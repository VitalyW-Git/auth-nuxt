import type { LoginPayloadInterface } from '~/types/interface/LoginPayloadInterface'
import type { LoginResponseType } from '~/types/type/LoginResponseType'
import type { MessageResponseInterface } from '~/types/interface/MessageResponseInterface'
import type { OAuthProviderType } from '~/types/type/OAuthProviderType'
import type { PhoneLoginPayloadInterface } from '~/types/interface/PhoneLoginPayloadInterface'
import type { RegisterPayloadInterface } from '~/types/interface/RegisterPayloadInterface'
import type { SendPhoneCodeResponseInterface } from '~/types/interface/SendPhoneCodeResponseInterface'
import type { SessionResponseInterface } from '~/types/interface/SessionResponseInterface'
import type { UserInterface } from '~/types/interface/UserInterface'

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
