<script setup lang="ts">
// Страница только для авторизованных. Путь /dashboard/settings выбран потому,
// что туда же редиректит OAuth-callback бэкенда (auth.controller.ts).
definePageMeta({ middleware: 'auth' })

const { user, logout } = useAuth()

const isLoading = ref(false)
const errors = ref<string[]>([])

// Имя необязательно: у аккаунта, созданного по телефону, его пока нет (ADR 0012).
const greeting = computed((): string =>
	user.value?.name ? `Здравствуйте, ${user.value.name}` : 'Здравствуйте'
)

const onLogout = async (): Promise<void> => {
	errors.value = []
	isLoading.value = true
	try {
		await logout()
		await navigateTo('/auth/login', { replace: true })
	} catch (error) {
		errors.value = extractApiErrors(error)
	} finally {
		isLoading.value = false
	}
}
</script>

<template>
	<v-container class="d-flex justify-center align-center" style="min-height: 100vh">
		<v-card v-if="user" width="440" class="pa-2">
			<v-card-title class="text-h5 pt-4">
				{{ greeting }}
			</v-card-title>
			<v-card-subtitle>Эта страница доступна только после входа</v-card-subtitle>

			<v-card-text>
				<v-alert
					v-if="errors.length"
					type="error"
					variant="tonal"
					class="mb-4"
				>
					<div v-for="message in errors" :key="message">
						{{ message }}
					</div>
				</v-alert>

				<v-list density="compact">
					<v-list-item title="Email" :subtitle="user.email ?? 'Не указан'" />
					<v-list-item title="Телефон" :subtitle="user.phone ?? 'Не указан'" />
					<v-list-item title="Роль" :subtitle="user.role" />
					<v-list-item
						title="Email подтверждён"
						:subtitle="user.isVerified ? 'Да' : 'Нет'"
					/>
					<v-list-item
						title="Двухфакторная аутентификация"
						:subtitle="user.isTwoFactorEnabled ? 'Включена' : 'Выключена'"
					/>
				</v-list>
			</v-card-text>

			<v-card-actions class="flex-wrap ga-2">
				<v-btn to="/clinic/schedule" color="primary" variant="tonal">Кабинет клиники</v-btn>
				<v-btn v-if="user.role === 'ADMIN'" to="/admin/clinics" color="primary" variant="tonal">
					Админ-панель
				</v-btn>
				<v-btn color="error" variant="tonal" :loading="isLoading" @click="onLogout">
					Выйти
				</v-btn>
			</v-card-actions>
		</v-card>
	</v-container>
</template>
