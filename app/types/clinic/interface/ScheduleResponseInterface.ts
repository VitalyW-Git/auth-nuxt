import type { ClinicSummaryInterface } from '~/types/clinic/interface/ClinicSummaryInterface'
import type { ScheduleDoctorInterface } from '~/types/clinic/interface/ScheduleDoctorInterface'
import type { ClinicServiceInterface } from '~/types/clinic/interface/ClinicServiceInterface'
import type { ScheduleAppointmentInterface } from '~/types/clinic/interface/ScheduleAppointmentInterface'
import type { WorkingIntervalInterface } from '~/types/clinic/interface/WorkingIntervalInterface'

// Соответствует modules/appointment/application/queries/results/schedule-result.interface.ts на сервере.
export interface ScheduleResponseInterface {
	clinic: ClinicSummaryInterface
	dates: string[]
	doctors: ScheduleDoctorInterface[]
	services: ClinicServiceInterface[]
	appointments: ScheduleAppointmentInterface[]
	workingIntervals: WorkingIntervalInterface[]
}
