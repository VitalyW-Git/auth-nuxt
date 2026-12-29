import type { ClinicSummaryInterface } from '~/types/clinic/interface/ClinicSummaryInterface'
import type { ScheduleQueryInterface } from '~/types/clinic/interface/ScheduleQueryInterface'
import type { ScheduleResponseInterface } from '~/types/clinic/interface/ScheduleResponseInterface'
import type { StaffBookingPayloadInterface } from '~/types/clinic/interface/StaffBookingPayloadInterface'
import type { ScheduleAppointmentInterface } from '~/types/clinic/interface/ScheduleAppointmentInterface'
import type { AppointmentStatusType } from '~/types/clinic/type/AppointmentStatusType'
export interface ClinicScheduleApiInterface {
 fetchClinics(): Promise<ClinicSummaryInterface[]>
 fetchSchedule(query: ScheduleQueryInterface): Promise<ScheduleResponseInterface>
 createAppointment(clinicId: string, payload: StaffBookingPayloadInterface): Promise<ScheduleAppointmentInterface>
 changeStatus(clinicId: string, appointmentId: string, version: number, status: AppointmentStatusType): Promise<ScheduleAppointmentInterface>
 reschedule(clinicId: string, appointmentId: string, version: number, date: string, time: string): Promise<ScheduleAppointmentInterface>
}
