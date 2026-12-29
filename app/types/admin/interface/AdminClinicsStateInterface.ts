import type { AdminClinicInterface } from '~/types/admin/interface/AdminClinicInterface'
import type { AdminCityOptionInterface } from '~/types/admin/interface/AdminCityOptionInterface'
import type { AdminOwnerOptionInterface } from '~/types/admin/interface/AdminOwnerOptionInterface'

export interface AdminClinicsStateInterface {
	cities: AdminCityOptionInterface[]
	clinics: AdminClinicInterface[]
	clinic: AdminClinicInterface | null
	owners: AdminOwnerOptionInterface[]
}
