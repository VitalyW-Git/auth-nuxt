<script setup lang="ts">
import type { ScheduleViewType } from '~/types/clinic/type/ScheduleViewType'
import type { StaffBookingPayloadInterface } from '~/types/clinic/interface/StaffBookingPayloadInterface'
import type { AppointmentStatusType } from '~/types/clinic/type/AppointmentStatusType'
import { ScheduleCalendar } from '~/utils/ScheduleCalendar'
definePageMeta({ middleware: 'auth' })
useHead({ title: 'Расписание — Кабинет клиники' })
const store = useClinicSchedule()
const { state } = store
const isLoading = ref(true)
const isSaving = ref(false)
const errors = ref<string[]>([])
const formErrors = ref<string[]>([])
const notice = ref('')
const isCreating = ref(false)
const selectedId = ref<string | null>(null)
const pendingOnly = ref(false)
const now = ref(new Date().toISOString())
const selected = computed(() => state.value.schedule?.appointments.find(item => item.id === selectedId.value) ?? null)
const clinic = computed(() => state.value.clinics.find(item => item.id === state.value.query.clinicId))
const canManage = computed(() => clinic.value?.role === 'OWNER' || clinic.value?.role === 'ADMIN')
const pendingCount = computed(() => state.value.schedule?.appointments.filter(item => item.status === 'PENDING').length ?? 0)
const dateLabel = computed(() => {
	const dates = state.value.schedule?.dates
	return dates?.length === 7 ? `${ScheduleCalendar.formatDate(dates[0] ?? state.value.query.date,true)} — ${ScheduleCalendar.formatDate(dates[6] ?? state.value.query.date,true)}` : state.value.query.date ? ScheduleCalendar.formatDate(state.value.query.date) : ''
})
let loadVersion: number = 0
const load = async (action: () => Promise<void>): Promise<void> => {
	const version: number = ++loadVersion
	errors.value = []
	isLoading.value = true
	try { await action() } catch (error) { if (version === loadVersion) errors.value = extractApiErrors(error) } finally { if (version === loadVersion) isLoading.value = false }
}
const onMove = async (direction: number): Promise<void> => { await load(() => store.load({ date: ScheduleCalendar.shiftDate(state.value.query.date,direction*(state.value.query.view === 'week' ? 7 : 1)) })) }
const onToday = async (): Promise<void> => { if (clinic.value) await load(() => store.load({ date: ScheduleCalendar.getLocal(new Date().toISOString(),clinic.value?.timezone ?? 'UTC').date })) }
const onView = async (view: ScheduleViewType): Promise<void> => { pendingOnly.value = false; await load(() => store.load({view})) }
const onSelectClinic = async (id: string): Promise<void> => { isCreating.value = false; selectedId.value = null; pendingOnly.value = false; notice.value = ''; await load(() => store.selectClinic(id)) }
const onCreate = (): void => { formErrors.value = []; isCreating.value = true }
const onSelect = (id: string): void => { formErrors.value = []; selectedId.value = id }
const save = async (action: () => Promise<boolean>, success: string): Promise<void> => {
	formErrors.value = []
	notice.value = ''
	isSaving.value = true
	try { const refreshed: boolean = await action(); isCreating.value = false; selectedId.value = null; notice.value = success; if (!refreshed) errors.value = ['Изменение сохранено, но расписание не удалось обновить. Нажмите «Повторить».'] } catch (error) { formErrors.value = extractApiErrors(error) } finally { isSaving.value = false }
}
const onSave = async (payload: StaffBookingPayloadInterface): Promise<void> => { await save(() => store.createAppointment(payload),'Запись создана') }
const onStatus = async (status: AppointmentStatusType): Promise<void> => {
	const appointment = selected.value
	if (appointment) await save(() => store.changeStatus(appointment.id,appointment.version,status),'Статус записи обновлён')
}
const onReschedule = async (date: string,time: string): Promise<void> => {
	const appointment = selected.value
	if (appointment) await save(() => store.reschedule(appointment.id,appointment.version,date,time),'Запись перенесена')
}
const onRetry = async (): Promise<void> => { await load(() => state.value.clinics.length ? store.load() : store.initialize()) }
onMounted(async () => { await load(store.initialize) })
const clock: ReturnType<typeof setInterval> = setInterval(() => { now.value = new Date().toISOString() },60000)
onScopeDispose(() => { clearInterval(clock); loadVersion += 1 })
</script>
<template>
	<ClinicShell :is-busy="isSaving" :clinics="state.clinics" :clinic-id="state.query.clinicId" @select-clinic="onSelectClinic">
		<div class="clinic__toolbar">
			<h1>Расписание</h1>
			<template v-if="clinic">
				<div class="clinic__date-controls">
					<v-btn icon="mdi-chevron-left" variant="outlined" size="small" aria-label="Предыдущий период" :disabled="isSaving" @click="onMove(-1)" />
					<v-btn variant="outlined" :disabled="isSaving" @click="onToday">Сегодня</v-btn>
					<v-btn icon="mdi-chevron-right" variant="outlined" size="small" aria-label="Следующий период" :disabled="isSaving" @click="onMove(1)" />
				</div>
				<span class="clinic__date-label">{{ dateLabel }}</span>
				<div class="clinic__view-controls" aria-label="Вид расписания">
					<button :class="{ 'is-active': state.query.view === 'day' }" :aria-pressed="state.query.view === 'day'" :disabled="isSaving" @click="onView('day')">День</button>
					<button :class="{ 'is-active': state.query.view === 'week' }" :aria-pressed="state.query.view === 'week'" :disabled="isSaving" @click="onView('week')">Неделя</button>
				</div>
				<v-btn v-if="canManage" color="primary" prepend-icon="mdi-plus" :disabled="!state.schedule?.doctors.length || !state.schedule.services.length || isSaving" @click="onCreate">Новая запись</v-btn>
			</template>
		</div>
		<v-alert v-if="notice" class="mb-4" type="success" variant="tonal" closable>{{ notice }}</v-alert>
		<v-alert v-if="errors.length" type="error" variant="tonal" class="mb-4">
			<p v-for="message in errors" :key="message">{{ message }}</p>
			<v-btn class="mt-2" variant="text" @click="onRetry">Повторить</v-btn>
		</v-alert>
		<v-progress-linear v-if="isLoading" indeterminate color="primary" aria-label="Загрузка расписания" />
		<div v-if="state.schedule" class="clinic__summary">
			<strong>{{ ScheduleCalendar.formatCount(state.schedule.doctors.length,'врач','врача','врачей') }} · {{ ScheduleCalendar.formatCount(state.schedule.appointments.length,'запись','записи','записей') }}</strong>
			<button v-if="pendingCount" class="clinic__pending-filter" :aria-pressed="pendingOnly" @click="pendingOnly = !pendingOnly">{{ pendingOnly ? 'Показать все записи' : `${pendingCount} ждут подтверждения` }}</button>
			<span class="clinic__timezone">{{ state.schedule.clinic.timezone }}</span>
			<div class="clinic__legend">
				<span class="clinic__legend-item clinic__legend-item--confirmed">Подтверждена</span>
				<span class="clinic__legend-item clinic__legend-item--pending">Ждёт подтверждения</span>
				<span class="clinic__legend-item clinic__legend-item--completed">Завершена</span>
				<span class="clinic__legend-item clinic__legend-item--cancelled">Отменена</span>
			</div>
		</div>
		<ClinicScheduleGrid v-if="state.schedule?.doctors.length" :schedule="state.schedule" :now="now" :pending-only="pendingOnly" @select="onSelect" />
		<div v-else-if="!isLoading && !errors.length" class="clinic__empty">
			<v-icon icon="mdi-calendar-blank-outline" size="48" />
			<h2>{{ clinic ? 'Нет врачей для отображения' : 'У вас пока нет доступа к клиникам' }}</h2>
			<p>{{ clinic ? 'Добавьте врачей и рабочие часы в клинику. Врач видит только своё расписание при наличии связанной карточки врача.' : 'Владелец клиники должен добавить вашу учётную запись в сотрудники.' }}</p>
		</div>
		<p v-if="state.schedule && !state.schedule.appointments.length && state.schedule.doctors.length" class="clinic__empty-note">На выбранный период записей пока нет.</p>
		<v-dialog v-model="isCreating" max-width="560" :persistent="isSaving">
			<ClinicAppointmentForm v-if="isCreating && state.schedule" :schedule="state.schedule" :date="state.query.date" :saving="isSaving" :errors="formErrors" @save="onSave" @close="isCreating = false" />
		</v-dialog>
		<v-dialog :model-value="!!selected" max-width="520" :persistent="isSaving" @update:model-value="selectedId = null">
			<ClinicAppointmentDetails v-if="selected && state.schedule" :key="selected.id" :appointment="selected" :doctors="state.schedule.doctors" :timezone="state.schedule.clinic.timezone" :can-manage="canManage" :saving="isSaving" :errors="formErrors" @status="onStatus" @reschedule="onReschedule" @close="selectedId = null" />
		</v-dialog>
	</ClinicShell>
</template>
