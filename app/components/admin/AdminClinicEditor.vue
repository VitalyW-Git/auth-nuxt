<script setup lang="ts">
import type { AdminClinicProfilePayloadInterface } from '~/types/admin/interface/AdminClinicProfilePayloadInterface'
import type { AdminOwnerOptionInterface } from '~/types/admin/interface/AdminOwnerOptionInterface'

const props = defineProps<{ clinicId?: string }>()
const store = useAdminClinics()
const { state } = store
const { user } = useAuth()
const isEditing = computed((): boolean => !!props.clinicId)
const title = computed((): string => isEditing.value ? 'Подключение клиники' : 'Создание клиники')
useHead({ title: () => `${title.value} — Администрирование` })
const draft = reactive<AdminClinicProfilePayloadInterface>({ name: '', city: '', phone: '', address: '', timezone: '' })
const selectedOwner = ref<AdminOwnerOptionInterface | null>(null)
const isValid = ref<boolean | null>(false)
const isLoading = ref(true)
const isSaving = ref(false)
const isLoadingOwners = ref(false)
const isLoadingCities = ref(false)
const loadErrors = ref<string[]>([])
const saveErrors = ref<string[]>([])
const ownerErrors = ref<string[]>([])
const cityErrors = ref<string[]>([])
const timezoneOptions = computed((): string[] => Array.from(new Set(['UTC', ...Intl.supportedValuesOf('timeZone'), draft.timezone].filter(Boolean))))
const ownerLabel = computed((): string => state.value.clinic?.owner?.name ?? state.value.clinic?.owner?.email ?? state.value.clinic?.owner?.phone ?? 'Не назначен')
const ownerContact = computed((): string => isEditing.value ? state.value.clinic?.owner?.email ?? state.value.clinic?.owner?.phone ?? '' : selectedOwner.value?.email ?? selectedOwner.value?.phone ?? '')
const connectionLabel = computed((): string => state.value.clinic?.connectionStatus === 'CONNECTED' ? 'Подключена' : 'Настройка')
let isActive: boolean = true
let ownerRequest: number = 0
let cityRequest: number = 0

// Правила соответствуют AdminClinicProfileDto и CreateAdminClinicDto сервера.
const nameRules = [(value: string): boolean | string => !!value.trim() || 'Введите название клиники']
const addressRules = [(value: string): boolean | string => !!value.trim() || 'Введите адрес клиники']
const phoneRules = [(value: string): boolean | string => /^\+[1-9]\d{1,14}$/.test(value.trim()) || 'Укажите телефон в международном формате, например +74951234567']
const timezoneRules = [(value: string): boolean | string => {
	if (!value) return 'Выберите часовой пояс клиники'
	try {
		new Intl.DateTimeFormat('ru', { timeZone: value }).format()
		return true
	} catch {
		return 'Выберите корректный часовой пояс клиники'
	}
}]

const onOwnerSearch = async (search: string): Promise<void> => {
	const request: number = ++ownerRequest
	ownerErrors.value = []
	isLoadingOwners.value = true
	try {
		await store.fetchOwnerOptions(search)
	} catch (error) {
		if (isActive && request === ownerRequest) ownerErrors.value = extractApiErrors(error)
	} finally {
		if (isActive && request === ownerRequest) isLoadingOwners.value = false
	}
}
const onCitySearch = async (search: string): Promise<void> => {
	const request: number = ++cityRequest
	cityErrors.value = []
	isLoadingCities.value = true
	try {
		await store.fetchCityOptions(search)
	} catch (error) {
		if (isActive && request === cityRequest) cityErrors.value = extractApiErrors(error)
	} finally {
		if (isActive && request === cityRequest) isLoadingCities.value = false
	}
}
const onLoad = async (): Promise<void> => {
	isLoading.value = true
	loadErrors.value = []
	try {
		if (props.clinicId) {
			await store.fetchClinic(props.clinicId)
			const clinic = state.value.clinic
			if (clinic && isActive) Object.assign(draft, { name: clinic.name, city: clinic.city ?? '', phone: clinic.phone ?? '', address: clinic.address ?? '', timezone: clinic.timezone })
		} else {
			await onOwnerSearch('')
		}
	} catch (error) {
		if (isActive) loadErrors.value = extractApiErrors(error)
	} finally {
		if (isActive) isLoading.value = false
	}
}
const onSubmit = async (): Promise<void> => {
	if (!isValid.value || isSaving.value || (!props.clinicId && !selectedOwner.value)) return
	const actorId: string | undefined = user.value?.id
	const profile: AdminClinicProfilePayloadInterface = { name: draft.name.trim(), city: draft.city, phone: draft.phone.trim(), address: draft.address.trim(), timezone: draft.timezone }
	isSaving.value = true
	saveErrors.value = []
	try {
		if (props.clinicId) await store.updateClinic(props.clinicId, profile)
		else if (selectedOwner.value) await store.createClinic({ ...profile, ownerId: selectedOwner.value.id })
		if (isActive && user.value?.id === actorId && user.value?.role === 'ADMIN') await navigateTo('/admin/clinics')
	} catch (error) {
		if (isActive && user.value?.id === actorId) saveErrors.value = extractApiErrors(error)
	} finally {
		if (isActive) isSaving.value = false
	}
}
onMounted(onLoad)
onScopeDispose((): void => { isActive = false })
</script>

<template>
	<AdminShell>
		<p class="admin__breadcrumb"><NuxtLink to="/admin/clinics">Администрирование / Клиники</NuxtLink> / {{ title }}</p>
		<div class="admin__heading"><div><h1>{{ title }}</h1><p>{{ isEditing ? 'Данные клиники клиента и её владельца' : 'Подключите клинику клиента к сервису' }}</p></div></div>
		<v-progress-linear v-if="isLoading" indeterminate color="primary" aria-label="Загрузка формы клиники" />
		<v-alert v-else-if="loadErrors.length" type="error" variant="tonal">
			<p v-for="message in loadErrors" :key="message">{{ message }}</p>
			<v-btn variant="text" @click="onLoad">Повторить</v-btn>
		</v-alert>
		<v-form v-else v-model="isValid" class="admin__editor" @submit.prevent="onSubmit">
			<section class="admin__form-card">
				<h2>Данные клиники</h2>
				<v-alert v-if="saveErrors.length" type="error" variant="tonal" class="mb-6"><p v-for="message in saveErrors" :key="message">{{ message }}</p></v-alert>
				<v-text-field v-model="draft.name" label="Название клиники" autocomplete="organization" variant="outlined" :rules="nameRules" :disabled="isSaving" />
				<div class="admin__form-row">
					<AdminCitySelect v-model="draft.city" :cities="state.cities" :is-loading="isLoadingCities" :is-disabled="isSaving" @search="onCitySearch" />
					<v-text-field v-model="draft.phone" label="Телефон клиники" type="tel" autocomplete="tel" placeholder="+74951234567" variant="outlined" :rules="phoneRules" :disabled="isSaving" />
				</div>
				<v-alert v-if="cityErrors.length" type="error" variant="tonal" class="mb-4"><p v-for="message in cityErrors" :key="message">{{ message }}</p></v-alert>
				<v-text-field v-model="draft.address" label="Адрес клиники" autocomplete="street-address" variant="outlined" :rules="addressRules" :disabled="isSaving" />
				<v-autocomplete v-model="draft.timezone" :items="timezoneOptions" label="Часовой пояс клиники" hint="Используется для расписания и записей на приём" persistent-hint variant="outlined" :rules="timezoneRules" :disabled="isSaving" />
				<div class="admin__form-section">
					<h2>Владелец кабинета</h2>
					<template v-if="isEditing"><strong>{{ ownerLabel }}</strong><p v-if="state.clinic?.owner?.email" class="mt-2">{{ state.clinic.owner.email }}</p><p v-if="state.clinic?.owner?.phone" class="mt-2">{{ state.clinic.owner.phone }}</p><p class="admin__form-note">Владелец назначен при создании клиники и не может быть изменён.</p></template>
					<template v-else>
						<AdminOwnerSelect v-model="selectedOwner" :owners="state.owners" :is-loading="isLoadingOwners" :is-disabled="isSaving" @search="onOwnerSearch" />
						<v-alert v-if="ownerErrors.length" type="error" variant="tonal" class="mt-4"><p v-for="message in ownerErrors" :key="message">{{ message }}</p></v-alert>
					</template>
				</div>
				<div class="admin__form-actions"><v-btn to="/admin/clinics" variant="outlined" :disabled="isSaving">Отмена</v-btn><v-btn type="submit" color="primary" :disabled="!isValid" :loading="isSaving">{{ isEditing ? 'Сохранить изменения' : 'Создать клинику' }}</v-btn></div>
			</section>
			<aside aria-label="Клиника клиента">
				<section class="admin__info-card">
					<h2>{{ isEditing ? 'Подключение клиники' : 'Клиника клиента' }}</h2>
					<p v-if="isEditing" class="mb-4"><span class="admin__status" :class="{ 'admin__status--setup': state.clinic?.connectionStatus === 'SETUP' }">{{ connectionLabel }}</span></p>
					<strong>{{ draft.name || 'Название клиники' }}</strong><p>{{ draft.city || 'Город не выбран' }}</p><p v-if="draft.address">{{ draft.address }}</p><p v-if="draft.phone">{{ draft.phone }}</p>
					<div class="admin__info-owner"><strong>Владелец кабинета</strong><p>{{ isEditing ? ownerLabel : selectedOwner?.name ?? selectedOwner?.email ?? selectedOwner?.phone ?? 'Не выбран' }}</p><small v-if="ownerContact">{{ ownerContact }}</small></div>
				</section>
				<section class="admin__info-card admin__info-card--tint"><h2>Администратор сервиса</h2><p>Вы подключаете клинику клиента. Доступ к кабинету получает выбранный владелец.</p></section>
			</aside>
		</v-form>
	</AdminShell>
</template>
