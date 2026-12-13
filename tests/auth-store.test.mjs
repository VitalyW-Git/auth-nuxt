import assert from 'node:assert/strict'
import test from 'node:test'
import { ref, watchEffect, nextTick } from 'vue'
import { AuthStore } from '../app/stores/AuthStore.ts'

const userConst = {
	id: 'user-1',
	email: 'patient@example.test',
	name: 'Пациент',
	picture: null,
	role: 'REGULAR',
	isVerified: true,
	isTwoFactorEnabled: false,
	method: 'CREDENTIALS',
	createdAt: '2026-12-13T00:00:00Z',
	updatedAt: '2026-12-13T00:00:00Z',
	phone: null,
	isPhoneVerified: false
}

const createStore = (overrides = {}, initialUser = null) => {
	const unexpectedCall = async () => {
		throw new Error('Неожиданный вызов API')
	}
	const api = {
		fetchProfile: unexpectedCall,
		confirmEmail: unexpectedCall,
		login: unexpectedCall,
		sendPhoneCode: unexpectedCall,
		loginWithPhone: unexpectedCall,
		logout: unexpectedCall,
		fetchOAuthUrl: unexpectedCall,
		register: unexpectedCall,
		requestPasswordReset: unexpectedCall,
		resetPassword: unexpectedCall,
		...overrides
	}
	const state = ref(initialUser)
	const redirects = []
	const store = new AuthStore(api, state, url => redirects.push(url))
	return { store, state, redirects }
}

test('Вход обновляет реактивный профиль; действие сохраняет this после деструктуризации', async () => {
	const payload = { email: userConst.email, password: 'example-password' }
	const { store, state } = createStore({
		login: async received => {
			assert.deepEqual(received, payload)
			return { user: userConst }
		}
	})
	const seenUsers = []
	const stop = watchEffect(() => seenUsers.push(store.user.value?.id ?? null))
	const { login, user } = store
	try {
		assert.strictEqual(user, state)
		assert.deepEqual(await login(payload), { user: userConst })
		await nextTick()
		assert.deepEqual(user.value, userConst)
		assert.deepEqual(seenUsers, [null, userConst.id])
	} finally {
		stop()
	}
})

test('Первый шаг 2FA не создаёт профиль; ответ с пользователем завершает вход', async () => {
	const message = { message: 'Введите код из письма' }
	const { store } = createStore({
		login: async payload => payload.code ? { user: userConst } : message
	})
	const payload = { email: userConst.email, password: 'example-password' }
	assert.deepEqual(await store.login(payload), message)
	assert.equal(store.user.value, null)
	await store.login({ ...payload, code: '123456' })
	assert.deepEqual(store.user.value, userConst)
})

test('Подтверждение email и вход по телефону возвращают пользователя и сохраняют профиль', async t => {
	for (const [action, payload] of [
		['confirmEmail', 'verification-token'],
		['loginWithPhone', { phone: '+79161234567', code: '1234' }]
	]) {
		await t.test(action, async () => {
			const { store } = createStore({
				[action]: async received => {
					assert.deepEqual(received, payload)
					return { user: userConst }
				}
			})
			assert.deepEqual(await store[action](payload), userConst)
			assert.deepEqual(store.user.value, userConst)
		})
	}
})

test('Регистрация, отправка SMS и восстановление пароля не создают локальную сессию', async () => {
	const calls = []
	const registration = { name: 'Пациент', email: userConst.email, password: 'example-password', passwordRepeat: 'example-password' }
	const { store } = createStore({
		register: async payload => {
			calls.push(['register', payload])
			return { message: 'Проверьте почту' }
		},
		sendPhoneCode: async phone => {
			calls.push(['sendPhoneCode', phone])
			return { isTestMode: true }
		},
		requestPasswordReset: async email => calls.push(['requestPasswordReset', email]),
		resetPassword: async (token, password) => calls.push(['resetPassword', token, password])
	})
	assert.deepEqual(await store.register(registration), { message: 'Проверьте почту' })
	assert.deepEqual(await store.sendPhoneCode('+79161234567'), { isTestMode: true })
	assert.equal(await store.requestPasswordReset(userConst.email), undefined)
	assert.equal(await store.resetPassword('reset-token', 'new-password'), undefined)
	assert.deepEqual(calls, [
		['register', registration],
		['sendPhoneCode', '+79161234567'],
		['requestPasswordReset', userConst.email],
		['resetPassword', 'reset-token', 'new-password']
	])
	assert.equal(store.user.value, null)
})

test('OAuth использует переданный переход и не создаёт сессию до callback', async () => {
	const url = 'https://oauth.example.test/authorize'
	const { store, redirects } = createStore({
		fetchOAuthUrl: async provider => {
			assert.equal(provider, 'yandex')
			return url
		}
	})
	const { loginWithOAuth } = store
	await loginWithOAuth('yandex')
	assert.deepEqual(redirects, [url])
	assert.equal(store.user.value, null)
})

test('Ошибка действия передаётся вызывающему коду и сохраняет прежний профиль', async () => {
	const error = new Error('Сервер недоступен')
	for (const action of ['login', 'confirmEmail', 'loginWithPhone', 'logout', 'register', 'sendPhoneCode', 'requestPasswordReset', 'resetPassword', 'loginWithOAuth']) {
		const { store, redirects } = createStore({
			[action === 'loginWithOAuth' ? 'fetchOAuthUrl' : action]: async () => { throw error }
		}, userConst)
		await assert.rejects(() => store[action]({}), received => received === error)
		assert.deepEqual(store.user.value, userConst)
		assert.deepEqual(redirects, [])
	}
})

test('Профиль загружается с сервера; мягкая проверка очищает его при ошибке', async () => {
	const { store } = createStore({ fetchProfile: async () => userConst })
	assert.deepEqual(await store.fetchProfile(), userConst)
	const guest = createStore({ fetchProfile: async () => { throw new Error('Нет сессии') } }, userConst)
	assert.equal(await guest.store.fetchProfile(), null)
	assert.equal(guest.store.user.value, null)
})

test('Поздний ответ профиля не восстанавливает пользователя после выхода', async () => {
	const pending = Promise.withResolvers()
	const { store } = createStore({ fetchProfile: () => pending.promise, logout: async () => {} }, userConst)
	const profileRequest = store.fetchProfile()
	await store.logout()
	pending.resolve(userConst)
	assert.equal(await profileRequest, null)
	assert.equal(store.user.value, null)
})

test('Проверка профиля, начатая во время выхода, также не восстанавливает сессию', async () => {
	const profile = Promise.withResolvers()
	const logout = Promise.withResolvers()
	const { store } = createStore({ fetchProfile: () => profile.promise, logout: () => logout.promise }, userConst)
	const logoutRequest = store.logout()
	const profileRequest = store.fetchProfile()
	logout.resolve()
	await logoutRequest
	profile.resolve(userConst)
	await profileRequest
	assert.equal(store.user.value, null)
})

test('Поздняя ошибка профиля не сбрасывает успешный вход', async () => {
	const pending = Promise.withResolvers()
	const { store } = createStore({ fetchProfile: () => pending.promise, login: async () => ({ user: userConst }) })
	const profileRequest = store.fetchProfile()
	await store.login({ email: userConst.email, password: 'example-password' })
	pending.reject(new Error('Прежний запрос без сессии'))
	assert.deepEqual(await profileRequest, userConst)
})

test('Проверка профиля во время входа не отменяет результат входа', async () => {
	const pending = Promise.withResolvers()
	const { store } = createStore({ login: () => pending.promise, fetchProfile: async () => { throw new Error('Нет сессии') } })
	const loginRequest = store.login({ email: userConst.email, password: 'example-password' })
	await store.fetchProfile()
	pending.resolve({ user: userConst })
	await loginRequest
	assert.deepEqual(store.user.value, userConst)
})

test('Поздний ответ входа не отменяет более поздний выход', async () => {
	const pending = Promise.withResolvers()
	const { store } = createStore({ login: () => pending.promise, logout: async () => {} })
	const loginRequest = store.login({ email: userConst.email, password: 'example-password' })
	await store.logout()
	pending.resolve({ user: userConst })
	await loginRequest
	assert.equal(store.user.value, null)
})

test('Экземпляры хранилища не разделяют состояние разных Nuxt-приложений', async () => {
	const first = createStore({ login: async () => ({ user: userConst }) })
	const second = createStore()
	await first.store.login({ email: userConst.email, password: 'example-password' })
	assert.deepEqual(first.store.user.value, userConst)
	assert.equal(second.store.user.value, null)
})
