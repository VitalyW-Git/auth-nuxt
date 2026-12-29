// Повторяет UserInterface бэкенда: src/modules/user/domain/common/interfaces/user.interface.ts
export interface UserInterface {
	id: string
	email: string | null
	name: string | null
	picture: string | null
	role: string
	isVerified: boolean
	isTwoFactorEnabled: boolean
	method: string
	createdAt: string
	updatedAt: string
	phone: string | null
	isPhoneVerified: boolean
}
