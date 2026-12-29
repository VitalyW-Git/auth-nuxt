import type { Ref } from 'vue'
import type { LoginPayloadInterface } from '~/types/auth/interface/LoginPayloadInterface'
import type { LoginResponseType } from '~/types/auth/type/LoginResponseType'
import type { MessageResponseInterface } from '~/types/shared/interface/MessageResponseInterface'
import type { OAuthProviderType } from '~/types/auth/type/OAuthProviderType'
import type { PhoneLoginPayloadInterface } from '~/types/auth/interface/PhoneLoginPayloadInterface'
import type { RegisterPayloadInterface } from '~/types/auth/interface/RegisterPayloadInterface'
import type { SendPhoneCodeResponseInterface } from '~/types/auth/interface/SendPhoneCodeResponseInterface'
import type { UserInterface } from '~/types/auth/interface/UserInterface'
import type { AuthApiInterface } from '~/types/auth/interface/AuthApiInterface'

export class AuthStore {
	private sessionVersion: number = 0

	constructor(
		private readonly api: AuthApiInterface,
		private readonly userState: Ref<UserInterface | null>,
		private readonly redirectToOAuth: (url: string) => void
	) {}

	public get user(): Readonly<Ref<UserInterface | null>> {
		return this.userState
	}

	// Стрелочные действия сохраняют this при const { login } = useAuth().
	public fetchProfile = async (): Promise<UserInterface | null> => {
		const version: number = this.sessionVersion
		let profile: UserInterface | null = null
		try {
			profile = await this.api.fetchProfile()
		} catch {
			// Сохраняем мягкую проверку сессии: недоступный профиль означает гостя.
			profile = null
		}
		if (version === this.sessionVersion) {
			this.userState.value = profile
		}
		return this.userState.value
	}

	public confirmEmail = async (token: string): Promise<UserInterface> => {
		const response = await this.executeSessionRequest(() => this.api.confirmEmail(token))
		return response.user
	}

	public login = async (payload: LoginPayloadInterface): Promise<LoginResponseType> => {
		return this.executeSessionRequest(() => this.api.login(payload))
	}

	public sendPhoneCode = async (phone: string): Promise<SendPhoneCodeResponseInterface> => {
		return this.api.sendPhoneCode(phone)
	}

	public loginWithPhone = async (payload: PhoneLoginPayloadInterface): Promise<UserInterface> => {
		const response = await this.executeSessionRequest(() => this.api.loginWithPhone(payload))
		return response.user
	}

	public logout = async (): Promise<void> => {
		const version: number = ++this.sessionVersion
		await this.api.logout()
		this.commitSession(null, version)
	}

	public loginWithOAuth = async (provider: OAuthProviderType): Promise<void> => {
		const url: string = await this.api.fetchOAuthUrl(provider)
		this.redirectToOAuth(url)
	}

	public register = async (
		payload: RegisterPayloadInterface
	): Promise<MessageResponseInterface> => {
		return this.api.register(payload)
	}

	public requestPasswordReset = async (email: string): Promise<void> => {
		await this.api.requestPasswordReset(email)
	}

	public resetPassword = async (token: string, password: string): Promise<void> => {
		await this.api.resetPassword(token, password)
	}

	private async executeSessionRequest<ResponseType extends LoginResponseType>(
		request: () => Promise<ResponseType>
	): Promise<ResponseType> {
		const version: number = ++this.sessionVersion
		const response: ResponseType = await request()
		if ('user' in response) {
			this.commitSession(response.user, version)
		}
		return response
	}

	private commitSession(user: UserInterface | null, version: number): void {
		if (version !== this.sessionVersion) {
			return
		}
		// Поздние ответы проверки профиля или прежнего входа не восстанавливают старую сессию.
		this.sessionVersion += 1
		this.userState.value = user
	}
}
