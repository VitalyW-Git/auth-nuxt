import type { AppointmentStatusType } from '~/types/clinic/type/AppointmentStatusType'

export interface ScheduleAppointmentInterface {
	id: string
	doctorId: string
	serviceId: string
	patientId: string
	patientName: string
	patientPhone: string
	serviceName: string
	startsAt: string
	endsAt: string
	status: AppointmentStatusType
	source: string
	patientComment: string | null
	version: number
	createdAt: string
}
