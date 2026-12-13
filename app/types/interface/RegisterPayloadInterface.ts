// Повторяет RegisterDto бэкенда: src/modules/auth/presentation/dto/register.dto.ts
export interface RegisterPayloadInterface {
	name: string
	email: string
	password: string
	passwordRepeat: string
}
