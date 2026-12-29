<script setup lang="ts">
definePageMeta({ middleware: ['auth', 'admin'] })
useHead({ title: 'Клиники клиентов — Администрирование' })
const store = useAdminClinics()
const { state } = store
const isLoading = ref(true)
const errors = ref<string[]>([])
const onLoad = async (): Promise<void> => {
	errors.value = []
	isLoading.value = true
	try {
		await store.fetchClinics()
	} catch (error) {
		errors.value = extractApiErrors(error)
	} finally {
		isLoading.value = false
	}
}
onMounted(onLoad)
</script>

<template>
	<AdminShell>
		<p class="admin__breadcrumb">Администрирование / Клиники</p>
		<div class="admin__heading">
			<div><h1>Клиники клиентов</h1><p>Список клиник, подключённых к сервису</p></div>
			<v-btn to="/admin/clinics/new" color="primary">Создать клинику</v-btn>
		</div>
		<v-alert v-if="errors.length" type="error" variant="tonal" class="mb-4">
			<p v-for="message in errors" :key="message">{{ message }}</p>
			<v-btn variant="text" class="mt-2" @click="onLoad">Повторить</v-btn>
		</v-alert>
		<v-progress-linear v-if="isLoading" indeterminate color="primary" aria-label="Загрузка клиник" />
		<section v-if="!errors.length" class="admin__table-card" aria-label="Клиники клиентов">
			<div class="admin__table-title"><h2>Список клиник клиентов</h2><span>Всего: {{ state.clinics.length }}</span></div>
			<div v-if="state.clinics.length" class="admin__table-scroll" tabindex="0" aria-label="Таблица клиник">
				<table class="admin__table">
					<thead><tr><th>Клиника</th><th>Город</th><th>Владелец кабинета</th><th>Подключение</th><th class="admin__actions-column">Действия</th></tr></thead>
					<tbody>
						<tr v-for="clinic in state.clinics" :key="clinic.id">
							<td><div class="admin__clinic-cell"><span class="admin__clinic-icon"><v-icon icon="mdi-hospital-building" size="20" /></span><div><NuxtLink :to="`/admin/clinics/${clinic.id}`">{{ clinic.name }}</NuxtLink><small>{{ clinic.address ?? 'Адрес не указан' }}</small></div></div></td>
							<td>{{ clinic.city ?? 'Не указан' }}</td>
							<td><strong>{{ clinic.owner?.name ?? clinic.owner?.email ?? clinic.owner?.phone ?? 'Не назначен' }}</strong><small v-if="clinic.owner?.email">{{ clinic.owner.email }}</small><small v-else-if="clinic.owner?.phone">{{ clinic.owner.phone }}</small></td>
							<td><span class="admin__status" :class="{ 'admin__status--setup': clinic.connectionStatus === 'SETUP' }">{{ clinic.connectionStatus === 'CONNECTED' ? 'Подключена' : 'Настройка' }}</span></td>
							<td class="admin__actions-column"><v-btn :to="`/admin/clinics/${clinic.id}`" icon="mdi-pencil" size="small" variant="outlined" color="primary" :aria-label="`Редактировать клинику ${clinic.name}`" /></td>
						</tr>
					</tbody>
				</table>
			</div>
			<div v-else-if="!isLoading" class="admin__empty"><v-icon icon="mdi-hospital-building" size="40" /><h2>Клиник пока нет</h2><p>Создайте первую клинику клиента и назначьте владельца её кабинета.</p></div>
		</section>
	</AdminShell>
</template>
