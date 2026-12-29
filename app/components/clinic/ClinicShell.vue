<script setup lang="ts">
import type { DeepReadonly } from 'vue'
import type { ClinicSummaryInterface } from '~/types/clinic/interface/ClinicSummaryInterface'
import { ScheduleCalendar } from '~/utils/ScheduleCalendar'
defineProps<{ clinics: DeepReadonly<ClinicSummaryInterface[]>; clinicId: string; isBusy: boolean }>()
const emit = defineEmits<{ selectClinic: [id: string] }>()
const { user } = useAuth()
const navigationConst = [
	{ title: 'Записи', icon: 'mdi-format-list-bulleted' },
	{ title: 'Пациенты', icon: 'mdi-account-multiple-outline' },
	{ title: 'Врачи', icon: 'mdi-account-outline' },
	{ title: 'Услуги и цены', icon: 'mdi-tag-outline' },
	{ title: 'Настройки клиники', icon: 'mdi-tune' }
]
const onSelectClinic = (event: Event): void => {
	if (event.target instanceof HTMLSelectElement) emit('selectClinic', event.target.value)
}
</script>
<template>
	<div class="clinic">
		<aside class="clinic__sidebar" aria-label="Кабинет клиники">
			<NuxtLink class="clinic__brand" to="/dashboard/settings">
				<span class="clinic__brand-mark" />
				<span>Кабинет клиники<small>Управление приёмами</small>
				</span>
			</NuxtLink>
			<label v-if="clinics.length" class="clinic__selector">
				<span>Клиника</span>
				<select :disabled="isBusy" :value="clinicId" @change="onSelectClinic">
					<option v-for="clinic in clinics" :key="clinic.id" :value="clinic.id">{{ clinic.name }}</option>
				</select>
			</label>
			<nav class="clinic__navigation" aria-label="Разделы кабинета">
				<NuxtLink class="clinic__nav-item clinic__nav-item--active" to="/clinic/schedule" aria-current="page">
					<v-icon icon="mdi-calendar-outline" />Расписание</NuxtLink>
				<button v-for="item in navigationConst" :key="item.title" class="clinic__nav-item" disabled :title="`${item.title}: раздел ещё не реализован`">
					<v-icon :icon="item.icon" />{{ item.title }}</button>
			</nav>
			<NuxtLink class="clinic__account" to="/dashboard/settings">
				<span class="clinic__avatar">{{ ScheduleCalendar.getInitials(user?.name ?? 'Пользователь') }}</span>
				<span>{{ user?.name ?? 'Мой профиль' }}<small>Личный профиль</small>
				</span>
			</NuxtLink>
		</aside>
		<div class="clinic__main">
			<slot />
		</div>
	</div>
</template>
<style lang="scss" src="~/assets/styles/clinic.scss"></style>
