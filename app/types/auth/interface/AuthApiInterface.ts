import type { LoginPayloadInterface } from '~/types/auth/interface/LoginPayloadInterface'
import type { LoginResponseType } from '~/types/auth/type/LoginResponseType'
import type { MessageResponseInterface } from '~/types/shared/interface/MessageResponseInterface'
import type { OAuthProviderType } from '~/types/auth/type/OAuthProviderType'
import type { PhoneLoginPayloadInterface } from '~/types/auth/interface/PhoneLoginPayloadInterface'
import type { RegisterPayloadInterface } from '~/types/auth/interface/RegisterPayloadInterface'
import type { SendPhoneCodeResponseInterface } from '~/types/auth/interface/SendPhoneCodeResponseInterface'
import type { SessionResponseInterface } from '~/types/auth/interface/SessionResponseInterface'
import type { UserInterface } from '~/types/auth/interface/UserInterface'

// Контракт авторизации не раскрывает хранилищу Axios и транспортные ответы.
export interface AuthApiInterface {
	fetchProfile(): Promise<UserInterface>
	confirmEmail(token: string): Promise<SessionResponseInterface>
	login(payload: LoginPayloadInterface): Promise<LoginResponseType>
	sendPhoneCode(phone: string): Promise<SendPhoneCodeResponseInterface>
	loginWithPhone(payload: PhoneLoginPayloadInterface): Promise<SessionResponseInterface>
	logout(): Promise<void>
	fetchOAuthUrl(provider: OAuthProviderType): Promise<string>
	register(payload: RegisterPayloadInterface): Promise<MessageResponseInterface>
	requestPasswordReset(email: string): Promise<void>
	resetPassword(token: string, password: string): Promise<void>
}
