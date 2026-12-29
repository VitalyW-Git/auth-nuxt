import { AdminClinicsApi } from '~/api/AdminClinicsApi'
import { AdminClinicsStore } from '~/stores/AdminClinicsStore'
import type { AdminClinicsStateInterface } from '~/types/admin/interface/AdminClinicsStateInterface'

// Один экземпляр на текущую страницу, без общего состояния разных администраторов.
export const useAdminClinics = (): AdminClinicsStore => {
	const state = ref<AdminClinicsStateInterface>({ clinics: [], clinic: null, owners: [], cities: [] })
	const store = new AdminClinicsStore(new AdminClinicsApi(useNuxtApp().$api), state)
	const { user } = useAuth()
	watch(() => `${user.value?.id ?? ''}:${user.value?.role ?? ''}`, store.clear, { flush: 'sync' })
	onScopeDispose(store.clear)
	return store
}
