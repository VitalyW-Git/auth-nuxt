import type { AxiosInstance } from 'axios'
import type { ClinicScheduleApiInterface } from '~/types/clinic/interface/ClinicScheduleApiInterface'
import type { ClinicSummaryInterface } from '~/types/clinic/interface/ClinicSummaryInterface'
import type { ScheduleQueryInterface } from '~/types/clinic/interface/ScheduleQueryInterface'
import type { ScheduleResponseInterface } from '~/types/clinic/interface/ScheduleResponseInterface'
import type { StaffBookingPayloadInterface } from '~/types/clinic/interface/StaffBookingPayloadInterface'
import type { ScheduleAppointmentInterface } from '~/types/clinic/interface/ScheduleAppointmentInterface'
import type { AppointmentStatusType } from '~/types/clinic/type/AppointmentStatusType'
export class ClinicScheduleApi implements ClinicScheduleApiInterface {
	constructor(private readonly client: AxiosInstance) {}
	public async fetchClinics(): Promise<ClinicSummaryInterface[]> {
		const { data } = await this.client.get<ClinicSummaryInterface[]>('/clinics')
		return data
	}
	public async fetchSchedule(query: ScheduleQueryInterface): Promise<ScheduleResponseInterface> {
		const { data } = await this.client.get<ScheduleResponseInterface>(`/clinics/${encodeURIComponent(query.clinicId)}/schedule`, { params: { date: query.date, view: query.view } })
		return data
	}
	public async createAppointment(clinicId: string, payload: StaffBookingPayloadInterface): Promise<ScheduleAppointmentInterface> {
		const { data } = await this.client.post<ScheduleAppointmentInterface>(`/clinics/${encodeURIComponent(clinicId)}/appointments`, payload)
		return data
	}
	public async changeStatus(clinicId: string, appointmentId: string, version: number, status: AppointmentStatusType): Promise<ScheduleAppointmentInterface> {
		const { data } = await this.client.patch<ScheduleAppointmentInterface>(`/clinics/${encodeURIComponent(clinicId)}/appointments/${encodeURIComponent(appointmentId)}/status`, { version, status })
		return data
	}
	public async reschedule(clinicId: string, appointmentId: string, version: number, date: string, time: string): Promise<ScheduleAppointmentInterface> {
		const { data } = await this.client.patch<ScheduleAppointmentInterface>(`/clinics/${encodeURIComponent(clinicId)}/appointments/${encodeURIComponent(appointmentId)}/time`, { version, date, time })
		return data
	}
}
