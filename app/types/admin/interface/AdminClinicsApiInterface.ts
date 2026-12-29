import type { AdminClinicInterface } from '~/types/admin/interface/AdminClinicInterface'
import type { AdminClinicPayloadInterface } from '~/types/admin/interface/AdminClinicPayloadInterface'
import type { AdminClinicProfilePayloadInterface } from '~/types/admin/interface/AdminClinicProfilePayloadInterface'
import type { AdminCityOptionInterface } from '~/types/admin/interface/AdminCityOptionInterface'
import type { AdminOwnerOptionInterface } from '~/types/admin/interface/AdminOwnerOptionInterface'

export interface AdminClinicsApiInterface {
	fetchClinics(): Promise<AdminClinicInterface[]>
	fetchClinic(id: string): Promise<AdminClinicInterface>
	fetchOwnerOptions(search: string): Promise<AdminOwnerOptionInterface[]>
	fetchCityOptions(search: string): Promise<AdminCityOptionInterface[]>
	createClinic(payload: AdminClinicPayloadInterface): Promise<AdminClinicInterface>
	updateClinic(id: string, payload: AdminClinicProfilePayloadInterface): Promise<AdminClinicInterface>
}
