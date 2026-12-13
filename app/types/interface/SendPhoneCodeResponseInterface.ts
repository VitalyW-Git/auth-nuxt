// Ответ POST /auth/phone/code. isTestMode — SMS не отправлено, код в логе сервера (только в разработке).
export interface SendPhoneCodeResponseInterface {
	isTestMode: boolean
}
