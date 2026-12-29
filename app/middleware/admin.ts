// Сервер отдельно проверяет платформенную роль для каждого административного запроса.
export default defineNuxtRouteMiddleware(() => {
	const { user } = useAuth()
	if (user.value?.role !== 'ADMIN') {
		return navigateTo('/dashboard/settings')
	}
})
