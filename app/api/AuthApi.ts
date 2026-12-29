import type { AxiosInstance } from 'axios'
import type { LoginPayloadInterface } from '~/types/auth/interface/LoginPayloadInterface'
import type { LoginResponseType } from '~/types/auth/type/LoginResponseType'
import type { MessageResponseInterface } from '~/types/shared/interface/MessageResponseInterface'
import type { OAuthProviderType } from '~/types/auth/type/OAuthProviderType'
import type { PhoneLoginPayloadInterface } from '~/types/auth/interface/PhoneLoginPayloadInterface'
import type { RegisterPayloadInterface } from '~/types/auth/interface/RegisterPayloadInterface'
import type { SendPhoneCodeResponseInterface } from '~/types/auth/interface/SendPhoneCodeResponseInterface'
import type { SessionResponseInterface } from '~/types/auth/interface/SessionResponseInterface'
import type { UserInterface } from '~/types/auth/interface/UserInterface'
import type { AuthApiInterface } from '~/types/auth/interface/AuthApiInterface'

export class AuthApi implements AuthApiInterface {
	constructor(private readonly client: AxiosInstance) {}

	public async fetchProfile(): Promise<UserInterface> {
		const { data } = await this.client.get<UserInterface>('/users/profile')
		return data
	}

	public async confirmEmail(token: string): Promise<SessionResponseInterface> {
		const { data } = await this.client.post<SessionResponseInterface>(
			'/auth/email-confirmation',
			{ token }
		)
		return data
	}

	public async login(payload: LoginPayloadInterface): Promise<LoginResponseType> {
		const { data } = await this.client.post<LoginResponseType>('/auth/login', payload)
		return data
	}

	public async sendPhoneCode(phone: string): Promise<SendPhoneCodeResponseInterface> {
		const { data } = await this.client.post<SendPhoneCodeResponseInterface>(
			'/auth/phone/code',
			{ phone }
		)
		return data
	}

	public async loginWithPhone(
		payload: PhoneLoginPayloadInterface
	): Promise<SessionResponseInterface> {
		const { data } = await this.client.post<SessionResponseInterface>('/auth/phone/login', payload)
		return data
	}

	public async logout(): Promise<void> {
		await this.client.post('/auth/logout')
	}

	public async fetchOAuthUrl(provider: OAuthProviderType): Promise<string> {
		const { data } = await this.client.get<{ url: string }>(`/auth/oauth/connect/${provider}`)
		return data.url
	}

	public async register(
		payload: RegisterPayloadInterface
	): Promise<MessageResponseInterface> {
		const { data } = await this.client.post<MessageResponseInterface>('/auth/register', payload)
		return data
	}

	public async requestPasswordReset(email: string): Promise<void> {
		await this.client.post('/auth/password-recovery/reset', { email })
	}

	public async resetPassword(token: string, password: string): Promise<void> {
		await this.client.post(`/auth/password-recovery/new/${encodeURIComponent(token)}`, { password })
	}
}
