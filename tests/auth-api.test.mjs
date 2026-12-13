import assert from 'node:assert/strict'
import test from 'node:test'
import axios from 'axios'
import { AuthApi } from '../app/api/AuthApi.ts'

const createApi = responseData => {
	const requests = []
	const client = axios.create({
		baseURL: '/api',
		withCredentials: true,
		adapter: async config => {
			requests.push(config)
			return { data: responseData, status: 200, statusText: 'OK', headers: {}, config }
		}
	})
	return { api: new AuthApi(client), client, requests }
}

test('AuthApi возвращает данные без Axios-обёртки и использует переданный клиент с cookie', async () => {
	const profile = { id: 'user-1' }
	const { api, requests } = createApi(profile)
	assert.deepEqual(await api.fetchProfile(), profile)
	assert.equal(requests[0].url, '/users/profile')
	assert.equal(requests[0].method, 'get')
	assert.equal(requests[0].baseURL, '/api')
	assert.equal(requests[0].withCredentials, true)
})

test('Тела запросов авторизации сохраняют контракты существующего бэкенда', async t => {
	const login = { email: 'patient@example.test', password: 'example-password', code: '123456' }
	const phone = { phone: '+79161234567', code: '1234' }
	const registration = { name: 'Пациент', ...login, passwordRepeat: 'example-password' }
	const cases = [
		['login', [login], '/auth/login', login],
		['confirmEmail', ['verification-token'], '/auth/email-confirmation', { token: 'verification-token' }],
		['sendPhoneCode', [phone.phone], '/auth/phone/code', { phone: phone.phone }],
		['loginWithPhone', [phone], '/auth/phone/login', phone],
		['register', [registration], '/auth/register', registration],
		['requestPasswordReset', [login.email], '/auth/password-recovery/reset', { email: login.email }],
		['resetPassword', ['a/b?c=#токен', 'new-password'], `/auth/password-recovery/new/${encodeURIComponent('a/b?c=#токен')}`, { password: 'new-password' }]
	]
	for (const [action, args, url, body] of cases) {
		await t.test(action, async () => {
			const response = { message: 'Ответ сервера', user: { id: 'user-1' }, isTestMode: true }
			const { api, requests } = createApi(response)
			const result = await api[action](...args)
			assert.equal(requests[0].method, 'post')
			assert.equal(requests[0].url, url)
			assert.deepEqual(JSON.parse(requests[0].data), body)
			assert.deepEqual(result, ['requestPasswordReset', 'resetPassword'].includes(action) ? undefined : response)
		})
	}
})

test('Выход вызывает сервер; адрес OAuth извлекается из ответа провайдера', async () => {
	const { api, requests } = createApi({ url: 'https://oauth.example.test/authorize' })
	assert.equal(await api.logout(), undefined)
	assert.equal(requests[0].url, '/auth/logout')
	assert.equal(requests[0].method, 'post')
	assert.equal(await api.fetchOAuthUrl('google'), 'https://oauth.example.test/authorize')
	assert.equal(requests[1].url, '/auth/oauth/connect/google')
	assert.equal(requests[1].method, 'get')
})

test('AuthApi передаёт ошибку транспорта вызывающему коду', async () => {
	const { api, client } = createApi(null)
	const error = new Error('Сеть недоступна')
	client.defaults.adapter = async () => { throw error }
	await assert.rejects(() => api.fetchProfile(), received => received === error)
	await assert.rejects(() => api.login({ email: 'patient@example.test', password: 'example-password' }), received => received === error)
})
