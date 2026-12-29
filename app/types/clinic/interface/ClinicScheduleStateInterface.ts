import type { ClinicSummaryInterface } from '~/types/clinic/interface/ClinicSummaryInterface'
import type { ScheduleQueryInterface } from '~/types/clinic/interface/ScheduleQueryInterface'
import type { ScheduleResponseInterface } from '~/types/clinic/interface/ScheduleResponseInterface'

export interface ClinicScheduleStateInterface {
	clinics: ClinicSummaryInterface[]
	query: ScheduleQueryInterface
	schedule: ScheduleResponseInterface | null
}
