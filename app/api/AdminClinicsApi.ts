import type { AxiosInstance } from 'axios'
import type { AdminClinicsApiInterface } from '~/types/admin/interface/AdminClinicsApiInterface'
import type { AdminClinicInterface } from '~/types/admin/interface/AdminClinicInterface'
import type { AdminClinicPayloadInterface } from '~/types/admin/interface/AdminClinicPayloadInterface'
import type { AdminClinicProfilePayloadInterface } from '~/types/admin/interface/AdminClinicProfilePayloadInterface'
import type { AdminCityOptionInterface } from '~/types/admin/interface/AdminCityOptionInterface'
import type { AdminOwnerOptionInterface } from '~/types/admin/interface/AdminOwnerOptionInterface'

export class AdminClinicsApi implements AdminClinicsApiInterface {
	constructor(private readonly client: AxiosInstance) {}

	public async fetchClinics(): Promise<AdminClinicInterface[]> {
		const { data } = await this.client.get<AdminClinicInterface[]>('/admin/clinics')
		return data
	}

	public async fetchClinic(id: string): Promise<AdminClinicInterface> {
		const { data } = await this.client.get<AdminClinicInterface>(`/admin/clinics/${encodeURIComponent(id)}`)
		return data
	}

	public async fetchOwnerOptions(search: string): Promise<AdminOwnerOptionInterface[]> {
		const { data } = await this.client.get<AdminOwnerOptionInterface[]>('/admin/users', { params: { search } })
		return data
	}

	public async createClinic(payload: AdminClinicPayloadInterface): Promise<AdminClinicInterface> {
		const { data } = await this.client.post<AdminClinicInterface>('/admin/clinics', payload)
		return data
	}

	public async fetchCityOptions(search: string): Promise<AdminCityOptionInterface[]> {
		const { data } = await this.client.get<AdminCityOptionInterface[]>('/admin/cities', { params: { search } })
		return data
	}

	public async updateClinic(id: string, payload: AdminClinicProfilePayloadInterface): Promise<AdminClinicInterface> {
		const profile: AdminClinicProfilePayloadInterface = { name: payload.name, city: payload.city, address: payload.address, phone: payload.phone, timezone: payload.timezone }
		const { data } = await this.client.patch<AdminClinicInterface>(`/admin/clinics/${encodeURIComponent(id)}`, profile)
		return data
	}
}
