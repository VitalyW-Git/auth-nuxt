import type { AdminClinicProfilePayloadInterface } from '~/types/admin/interface/AdminClinicProfilePayloadInterface'

// Соответствует nestjs-server/src/modules/clinic/presentation/dto/create-admin-clinic.dto.ts.
export interface AdminClinicPayloadInterface extends AdminClinicProfilePayloadInterface {
	ownerId: string
}
