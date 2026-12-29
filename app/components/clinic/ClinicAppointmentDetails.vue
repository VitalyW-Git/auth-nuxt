<script setup lang="ts">
import type { DeepReadonly } from 'vue'
import type { ScheduleAppointmentInterface } from '~/types/clinic/interface/ScheduleAppointmentInterface'
import type { ScheduleDoctorInterface } from '~/types/clinic/interface/ScheduleDoctorInterface'
import type { AppointmentStatusType } from '~/types/clinic/type/AppointmentStatusType'
import { ScheduleCalendar } from '~/utils/ScheduleCalendar'
const props = defineProps<{ appointment: DeepReadonly<ScheduleAppointmentInterface>; doctors: DeepReadonly<ScheduleDoctorInterface[]>; timezone: string; canManage: boolean; saving: boolean; errors: string[] }>()
const emit = defineEmits<{ status: [status: AppointmentStatusType]; reschedule: [date: string,time: string]; close: [] }>()
const statusLabelsConst = { PENDING: 'Ждёт подтверждения', CONFIRMED: 'Подтверждена', COMPLETED: 'Завершена', CANCELLED: 'Отменена' }
const sourceLabelsConst: Record<string,string> = { ADMIN: 'Кабинет клиники', PHONE: 'По телефону', WIDGET: 'Виджет', WEBSITE: 'Сайт' }
const local = computed(() => ScheduleCalendar.getLocal(props.appointment.startsAt,props.timezone))
const doctor = computed(() => props.doctors.find(item => item.id === props.appointment.doctorId))
const canChange = computed(() => props.canManage && ['PENDING','CONFIRMED'].includes(props.appointment.status))
const isRescheduling = ref(false)
const isCancelling = ref(false)
const date = ref(local.value.date)
const time = ref(local.value.time)
const onReschedule = (): void => { if (date.value && time.value) emit('reschedule',date.value,time.value) }
</script>
<template>
	<v-card rounded="xl" :title="appointment.patientName">
		<v-card-text>
			<v-alert v-for="message in errors" :key="message" type="error" variant="tonal" class="mb-3">{{ message }}</v-alert>
			<p class="mb-4">
				<a :href="`tel:${appointment.patientPhone}`">{{ appointment.patientPhone }}</a>
			</p>
			<v-chip class="mb-4">{{ statusLabelsConst[appointment.status] }}</v-chip>
			<dl class="clinic__details">
				<dt>Услуга</dt>
				<dd>{{ appointment.serviceName }}</dd>
				<dt>Врач</dt>
				<dd>{{ doctor?.fullName ?? 'Врач' }}</dd>
				<dt>Дата и время</dt>
				<dd>{{ ScheduleCalendar.formatDate(local.date) }}, {{ local.time }}–{{ ScheduleCalendar.getLocal(appointment.endsAt,timezone).time }}<small>{{ timezone }}</small>
				</dd>
				<dt>Источник</dt>
				<dd>{{ sourceLabelsConst[appointment.source] ?? appointment.source }}</dd>
				<dt v-if="appointment.patientComment">Комментарий</dt>
				<dd v-if="appointment.patientComment">{{ appointment.patientComment }}</dd>
			</dl>
			<div v-if="canChange" class="clinic__detail-actions">
				<v-btn v-if="appointment.status === 'PENDING'" color="primary" :loading="saving" @click="emit('status','CONFIRMED')">Подтвердить</v-btn>
				<v-btn v-if="appointment.status === 'CONFIRMED'" variant="tonal" :disabled="saving" @click="emit('status','COMPLETED')">Завершить приём</v-btn>
				<v-btn variant="outlined" :disabled="saving" @click="isRescheduling = !isRescheduling">Перенести</v-btn>
				<v-btn color="error" variant="text" :disabled="saving" @click="isCancelling = !isCancelling">Отменить запись</v-btn>
			</div>
			<v-form v-if="isRescheduling && canChange" class="mt-4" @submit.prevent="onReschedule">
				<div class="clinic__form-row">
					<v-text-field v-model="date" label="Новая дата" type="date" min="2000-01-01" max="2100-12-31" :disabled="saving" />
					<v-text-field v-model="time" label="Новое время" type="time" :disabled="saving" />
				</div>
				<v-btn type="submit" color="primary" :disabled="!date || !time" :loading="saving">Сохранить время</v-btn>
			</v-form>
			<v-alert v-if="isCancelling && canChange" class="mt-4" type="warning" variant="tonal">Отменить запись и освободить время врача?<v-btn color="error" class="mt-2" :loading="saving" @click="emit('status','CANCELLED')">Да, отменить запись</v-btn>
			</v-alert>
		</v-card-text>
		<v-card-actions>
			<v-spacer />
			<v-btn :disabled="saving" @click="emit('close')">Закрыть</v-btn>
		</v-card-actions>
	</v-card>
</template>
