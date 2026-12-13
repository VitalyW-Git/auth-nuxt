// Повторяет LoginDto бэкенда: src/modules/auth/presentation/dto/login.dto.ts
export interface LoginPayloadInterface {
	email: string
	password: string
	code?: string
}
