<script setup lang="ts">
import type { DeepReadonly } from 'vue'
import type { ScheduleResponseInterface } from '~/types/clinic/interface/ScheduleResponseInterface'
import type { StaffBookingPayloadInterface } from '~/types/clinic/interface/StaffBookingPayloadInterface'
const props = defineProps<{ schedule: DeepReadonly<ScheduleResponseInterface>; date: string; saving: boolean; errors: string[] }>()
const emit = defineEmits<{ save: [payload: StaffBookingPayloadInterface]; close: [] }>()
const isValid = ref<boolean | null>(false)
const draft = reactive<StaffBookingPayloadInterface>({ doctorId: props.schedule.doctors.find(doctor => !doctor.archived)?.id ?? '', serviceId: props.schedule.services[0]?.id ?? '', patientName: '', patientPhone: '', date: props.date, time: '09:00', patientComment: '' })
const doctors = computed(() => props.schedule.doctors.filter(doctor => !doctor.archived))
const duration = computed(() => props.schedule.services.find(service => service.id === draft.serviceId)?.durationMinutes ?? 0)
// Повторяет StaffBookingDto сервера: modules/appointment/presentation/dto/staff-booking.dto.ts.
const nameRules = [(value: string): boolean | string => (value.trim().length >= 2 && value.trim().length <= 150) || 'Имя пациента должно содержать от 2 до 150 символов']
const phoneRules = [(value: string): boolean | string => /^\+[1-9]\d{7,14}$/.test(value) || 'Введите телефон в международном формате, например +79161234567']
const requiredRules = [(value: string): boolean | string => !!value || 'Заполните поле']
const commentRules = [(value: string): boolean | string => value.length <= 2000 || 'Комментарий должен содержать не более 2000 символов']
const onSubmit = (): void => { if (isValid.value) emit('save',{ ...draft, patientName: draft.patientName.trim() }) }
</script>
<template>
	<v-card rounded="xl" title="Новая запись">
		<v-card-text>
			<v-alert v-for="message in errors" :key="message" type="error" variant="tonal" class="mb-3">{{ message }}</v-alert>
			<v-form v-model="isValid" :disabled="saving" @submit.prevent="onSubmit">
				<v-select v-model="draft.doctorId" label="Врач" :items="doctors" item-title="fullName" item-value="id" :rules="requiredRules" />
				<v-select v-model="draft.serviceId" label="Услуга" :items="schedule.services" item-title="name" item-value="id" :rules="requiredRules" />
				<p class="mb-4">Длительность: {{ duration }} мин. Время клиники: {{ schedule.clinic.timezone }}.</p>
				<div class="clinic__form-row">
					<v-text-field v-model="draft.date" label="Дата" type="date" min="2000-01-01" max="2100-12-31" :rules="requiredRules" />
					<v-text-field v-model="draft.time" label="Время" type="time" :rules="requiredRules" />
				</div>
				<v-text-field v-model="draft.patientName" label="Имя пациента" autocomplete="name" :rules="nameRules" maxlength="150" />
				<v-text-field v-model="draft.patientPhone" label="Телефон пациента" autocomplete="tel" type="tel" placeholder="+79161234567" :rules="phoneRules" />
				<p class="mb-4">Если карточка с таким телефоном уже есть в клинике, запись будет привязана к ней.</p>
				<v-textarea v-model="draft.patientComment" label="Комментарий" :rules="commentRules" maxlength="2000" rows="2" />
				<div class="clinic__form-actions">
					<v-btn variant="text" :disabled="saving" @click="emit('close')">Отмена</v-btn>
					<v-btn color="primary" type="submit" :disabled="!isValid" :loading="saving">Создать запись</v-btn>
				</div>
			</v-form>
		</v-card-text>
	</v-card>
</template>
