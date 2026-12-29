import assert from 'node:assert/strict'
import test from 'node:test'
import { ref } from 'vue'
import axios from 'axios'
import { AdminClinicsApi } from '../app/api/AdminClinicsApi.ts'
import { AdminClinicsStore } from '../app/stores/AdminClinicsStore.ts'

const createStore = (overrides = {}) => {
	const unexpected = async () => { throw new Error('Неожиданный вызов API') }
	const api = { fetchClinics: unexpected, fetchClinic: unexpected, fetchOwnerOptions: unexpected, fetchCityOptions: unexpected, createClinic: unexpected, updateClinic: unexpected, ...overrides }
	const state = ref({ clinics: [], clinic: null, owners: [], cities: [] })
	return { api, state, store: new AdminClinicsStore(api, state) }
}
const deferred = () => {
	let resolve
	const promise = new Promise(done => { resolve = done })
	return { promise, resolve }
}

test('Хранилище admin передаёт запросы и сохраняет this после деструктуризации', async () => {
	const clinics = [{ id: 'clinic-1', name: 'Клиника клиента' }]
	const { store } = createStore({ fetchClinics: async () => clinics })
	const { fetchClinics } = store
	await fetchClinics()
	assert.deepEqual(store.state.value.clinics, clinics)
})

test('Поздние ответы списка, владельцев и городов не возвращают данные после очистки', async () => {
	const list = deferred()
	const owners = deferred()
	const cities = deferred()
	const { store } = createStore({ fetchClinics: () => list.promise, fetchOwnerOptions: () => owners.promise, fetchCityOptions: () => cities.promise })
	const loading = store.fetchClinics()
	const searching = store.fetchOwnerOptions('Анна')
	const searchingCity = store.fetchCityOptions('Москва')
	store.clear()
	list.resolve([{ id: 'old-clinic' }])
	owners.resolve([{ id: 'old-owner' }])
	cities.resolve([{ value: 'г Москва' }])
	await Promise.all([loading, searching, searchingCity])
	assert.deepEqual(store.state.value, { clinics: [], clinic: null, owners: [], cities: [] })
})

test('Ответ прежней клиники и прежнего поиска не заменяет последний выбор', async () => {
	const old = deferred()
	const oldOwner = deferred()
	const { store } = createStore({ fetchClinic: id => id === 'old' ? old.promise : Promise.resolve({ id }), fetchOwnerOptions: search => search === 'old' ? oldOwner.promise : Promise.resolve([{ id: search }]) })
	const loading = store.fetchClinic('old')
	const searching = store.fetchOwnerOptions('old')
	await store.fetchClinic('current')
	await store.fetchOwnerOptions('current-owner')
	old.resolve({ id: 'old' })
	oldOwner.resolve([{ id: 'old-owner' }])
	await Promise.all([loading, searching])
	assert.equal(store.state.value.clinic.id, 'current')
	assert.equal(store.state.value.owners[0].id, 'current-owner')
})

test('Ошибка сохранения не меняет прочитанные данные и передаётся форме', async () => {
	const failure = new Error('Не удалось сохранить клинику')
	const { store } = createStore({ fetchClinic: async id => ({ id, name: 'Исходная клиника' }), updateClinic: async () => { throw failure } })
	await store.fetchClinic('clinic')
	await assert.rejects(() => store.updateClinic('clinic', { name: 'Новое название' }), error => error === failure)
	assert.equal(store.state.value.clinic.name, 'Исходная клиника')
})

test('Экземпляры admin не разделяют данные разных страниц', async () => {
	const first = createStore({ fetchClinics: async () => [{ id: 'first' }] })
	const second = createStore({ fetchClinics: async () => [{ id: 'second' }] })
	await first.store.fetchClinics()
	assert.deepEqual(second.store.state.value.clinics, [])
})

test('Административный API сохраняет владельца только при создании и ищет города через сервер', async () => {
	const requests = []
	const client = axios.create({ baseURL: '/api', withCredentials: true, adapter: async config => { requests.push(config); return { data: { id: 'saved' }, status: 200, statusText: 'OK', headers: {}, config } } })
	const api = new AdminClinicsApi(client)
	const payload = { name: 'Клиника', city: 'Москва', address: 'Тверская, 12', phone: '+74951234567', timezone: 'Europe/Moscow', ownerId: 'owner' }
	await api.fetchClinics()
	await api.fetchOwnerOptions('Ольга')
	await api.createClinic(payload)
	await api.updateClinic('a/b', payload)
	await api.fetchCityOptions('Мос')
	assert.equal(requests[0].url, '/admin/clinics')
	assert.deepEqual(requests[1].params, { search: 'Ольга' })
	assert.deepEqual(JSON.parse(requests[2].data), payload)
	assert.equal(requests[3].url, '/admin/clinics/a%2Fb')
	const { ownerId, ...profile } = payload
	assert.deepEqual(JSON.parse(requests[3].data), profile)
	assert.equal(JSON.parse(requests[2].data).ownerId, ownerId)
	assert.equal(requests[4].url, '/admin/cities')
	assert.deepEqual(requests[4].params, { search: 'Мос' })
	assert.ok(requests.every(config => config.withCredentials && config.baseURL === '/api'))
})

test('Поиск города сохраняет последний ответ и очищает подсказки при пустой строке', async () => {
	const previous = deferred()
	const current = deferred()
	const { store } = createStore({ fetchCityOptions: search => search === 'Мос' ? previous.promise : current.promise })
	const first = store.fetchCityOptions('Мос')
	const second = store.fetchCityOptions('Каз')
	current.resolve([{ value: 'Респ Татарстан, г Казань' }])
	await second
	previous.resolve([{ value: 'г Москва' }])
	await first
	assert.deepEqual(store.state.value.cities, [{ value: 'Респ Татарстан, г Казань' }])
	await store.fetchCityOptions(' ')
	assert.deepEqual(store.state.value.cities, [])
})
