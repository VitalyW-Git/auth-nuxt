import { readonly, type DeepReadonly, type Ref } from 'vue'
import type { AdminClinicsApiInterface } from '~/types/admin/interface/AdminClinicsApiInterface'
import type { AdminClinicsStateInterface } from '~/types/admin/interface/AdminClinicsStateInterface'
import type { AdminClinicInterface } from '~/types/admin/interface/AdminClinicInterface'
import type { AdminClinicPayloadInterface } from '~/types/admin/interface/AdminClinicPayloadInterface'
import type { AdminClinicProfilePayloadInterface } from '~/types/admin/interface/AdminClinicProfilePayloadInterface'

export class AdminClinicsStore {
	private lifecycleVersion: number = 0
	private listVersion: number = 0
	private clinicVersion: number = 0
	private ownersVersion: number = 0
	private citiesVersion: number = 0

	constructor(
		private readonly api: AdminClinicsApiInterface,
		private readonly stateRef: Ref<AdminClinicsStateInterface>
	) {}

	public get state(): DeepReadonly<Ref<AdminClinicsStateInterface>> {
		return readonly(this.stateRef)
	}

	public fetchClinics = async (): Promise<void> => {
		const request: number = ++this.listVersion
		const lifecycle: number = this.lifecycleVersion
		const clinics = await this.api.fetchClinics()
		if (lifecycle === this.lifecycleVersion && request === this.listVersion) {
			this.stateRef.value.clinics = clinics
		}
	}

	public fetchClinic = async (id: string): Promise<void> => {
		const request: number = ++this.clinicVersion
		const lifecycle: number = this.lifecycleVersion
		this.stateRef.value.clinic = null
		const clinic = await this.api.fetchClinic(id)
		if (lifecycle === this.lifecycleVersion && request === this.clinicVersion) {
			this.stateRef.value.clinic = clinic
		}
	}

	public fetchOwnerOptions = async (search: string): Promise<void> => {
		const request: number = ++this.ownersVersion
		const lifecycle: number = this.lifecycleVersion
		const owners = await this.api.fetchOwnerOptions(search)
		if (lifecycle === this.lifecycleVersion && request === this.ownersVersion) {
			this.stateRef.value.owners = owners
		}
	}

	public createClinic = async (payload: AdminClinicPayloadInterface): Promise<AdminClinicInterface> => {
		return this.api.createClinic(payload)
	}

	public fetchCityOptions = async (search: string): Promise<void> => {
		const request: number = ++this.citiesVersion
		const lifecycle: number = this.lifecycleVersion
		this.stateRef.value.cities = []
		if (!search.trim()) {
			return
		}
		const cities = await this.api.fetchCityOptions(search)
		if (lifecycle === this.lifecycleVersion && request === this.citiesVersion) {
			this.stateRef.value.cities = cities
		}
	}

	public updateClinic = async (id: string, payload: AdminClinicProfilePayloadInterface): Promise<AdminClinicInterface> => {
		return this.api.updateClinic(id, payload)
	}

	public clear = (): void => {
		this.lifecycleVersion += 1
		this.listVersion += 1
		this.clinicVersion += 1
		this.ownersVersion += 1
		this.citiesVersion += 1
		this.stateRef.value = { clinics: [], clinic: null, owners: [], cities: [] }
	}
}
