import { ClinicScheduleApi } from '~/api/ClinicScheduleApi'
import { ClinicScheduleStore } from '~/stores/ClinicScheduleStore'
import type { ClinicScheduleStateInterface } from '~/types/clinic/interface/ClinicScheduleStateInterface'
// Вызывается один раз в странице: состояние и зависимости живут до её размонтирования.
export const useClinicSchedule = (): ClinicScheduleStore => {
	const state = ref<ClinicScheduleStateInterface>({ clinics: [], query: { clinicId: '', date: '', view: 'day' }, schedule: null })
	const store = new ClinicScheduleStore(new ClinicScheduleApi(useNuxtApp().$api), state)
	const { user } = useAuth()
	watch(() => user.value?.id, () => store.clear(), { flush: 'sync' })
	onScopeDispose(store.clear)
	return store
}
