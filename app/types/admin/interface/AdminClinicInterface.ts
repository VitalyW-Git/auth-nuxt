import type { AdminOwnerOptionInterface } from '~/types/admin/interface/AdminOwnerOptionInterface'
import type { AdminConnectionStatusType } from '~/types/admin/type/AdminConnectionStatusType'

export interface AdminClinicInterface {
	id: string
	name: string
	city: string | null
	address: string | null
	phone: string | null
	timezone: string
	owner: AdminOwnerOptionInterface | null
	connectionStatus: AdminConnectionStatusType
	createdAt: string
	updatedAt: string
}
