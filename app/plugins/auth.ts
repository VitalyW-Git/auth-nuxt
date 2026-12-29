import { AuthApi } from '~/api/AuthApi'
import { AuthStore } from '~/stores/AuthStore'
import type { UserInterface } from '~/types/auth/interface/UserInterface'

export default defineNuxtPlugin({
	name: 'auth-store',
	dependsOn: ['api'],
	setup(nuxtApp): { provide: { auth: AuthStore } } {
		// В useState остаются только данные пользователя; экземпляры классов не сериализуются.
		const user = useState<UserInterface | null>('auth-user', () => null)
		const api: AuthApi = new AuthApi(nuxtApp.$api)
		const auth: AuthStore = new AuthStore(api, user, (url: string): void => {
			window.location.href = url
		})
		return { provide: { auth } }
	}
})
