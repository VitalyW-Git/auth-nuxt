import { readonly, type DeepReadonly, type Ref } from 'vue'
import type { ClinicScheduleApiInterface } from '~/types/clinic/interface/ClinicScheduleApiInterface'
import type { ClinicScheduleStateInterface } from '~/types/clinic/interface/ClinicScheduleStateInterface'
import type { ScheduleQueryInterface } from '~/types/clinic/interface/ScheduleQueryInterface'
import type { StaffBookingPayloadInterface } from '~/types/clinic/interface/StaffBookingPayloadInterface'
import type { AppointmentStatusType } from '~/types/clinic/type/AppointmentStatusType'
export class ClinicScheduleStore {
	private requestVersion: number = 0
	private lifetimeVersion: number = 0
	constructor(private readonly api: ClinicScheduleApiInterface, private readonly stateRef: Ref<ClinicScheduleStateInterface>) {}
	public get state(): DeepReadonly<Ref<ClinicScheduleStateInterface>> { return readonly(this.stateRef) }
	public initialize = async (): Promise<void> => {
		const lifetime: number = this.lifetimeVersion
		const clinics = await this.api.fetchClinics()
		if (lifetime !== this.lifetimeVersion) return
		this.stateRef.value.clinics = clinics
		const clinic = clinics[0]
		if (clinic) await this.selectClinic(clinic.id)
	}
	public selectClinic = async (clinicId: string): Promise<void> => {
		const clinic = this.stateRef.value.clinics.find(item => item.id === clinicId)
		if (!clinic) return
		this.stateRef.value.schedule = null
		this.stateRef.value.query = { clinicId, date: new Intl.DateTimeFormat('sv-SE', { timeZone: clinic.timezone }).format(new Date()), view: this.stateRef.value.query.view }
		await this.load()
	}
	public load = async (changes: Partial<ScheduleQueryInterface> = {}): Promise<void> => {
		const version: number = ++this.requestVersion
		const previous: ScheduleQueryInterface = this.stateRef.value.query
		this.stateRef.value.query = { ...previous, ...changes }
		const query: ScheduleQueryInterface = { ...this.stateRef.value.query }
		if (!query.clinicId) return
		if (previous.clinicId !== query.clinicId || previous.date !== query.date || previous.view !== query.view) this.stateRef.value.schedule = null
		const schedule = await this.api.fetchSchedule(query)
		if (version === this.requestVersion) this.stateRef.value.schedule = schedule
	}
	public createAppointment = async (payload: StaffBookingPayloadInterface): Promise<boolean> => {
		return this.mutate(clinicId => this.api.createAppointment(clinicId, payload))
	}
	public changeStatus = async (appointmentId: string, version: number, status: AppointmentStatusType): Promise<boolean> => {
		return this.mutate(clinicId => this.api.changeStatus(clinicId, appointmentId, version, status))
	}
	public reschedule = async (appointmentId: string, version: number, date: string, time: string): Promise<boolean> => {
		return this.mutate(clinicId => this.api.reschedule(clinicId, appointmentId, version, date, time))
	}
	public clear = (): void => {
		this.requestVersion += 1
		this.lifetimeVersion += 1
		this.stateRef.value = { clinics: [], query: { clinicId: '', date: '', view: 'day' }, schedule: null }
	}
	private async mutate(action: (clinicId: string) => Promise<unknown>): Promise<boolean> {
		const clinicId: string = this.stateRef.value.query.clinicId
		const lifetime: number = this.lifetimeVersion
		await action(clinicId)
		if (lifetime !== this.lifetimeVersion || clinicId !== this.stateRef.value.query.clinicId) return true
		// Запись уже сохранена: сбой повторного чтения не должен предлагать создать её второй раз.
		try { await this.load(); return true } catch { return false }
	}
}
