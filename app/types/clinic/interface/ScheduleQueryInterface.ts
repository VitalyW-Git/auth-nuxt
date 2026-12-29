import type { ScheduleViewType } from '~/types/clinic/type/ScheduleViewType'

export interface ScheduleQueryInterface {
	clinicId: string
	date: string
	view: ScheduleViewType
}
