<script setup lang="ts">
import type { DeepReadonly } from 'vue'
import type { ScheduleResponseInterface } from '~/types/clinic/interface/ScheduleResponseInterface'
import type { ScheduleAppointmentInterface } from '~/types/clinic/interface/ScheduleAppointmentInterface'
import { ScheduleCalendar } from '~/utils/ScheduleCalendar'
const props = defineProps<{ schedule: DeepReadonly<ScheduleResponseInterface>; now: string; pendingOnly: boolean }>()
const emit = defineEmits<{ select: [id: string] }>()
const statusLabelsConst = { PENDING: 'Ждёт подтверждения', CONFIRMED: 'Подтверждена', COMPLETED: 'Завершена', CANCELLED: 'Отменена' }
const columns = computed(() => props.schedule.dates.flatMap(date => props.schedule.doctors.map(doctor => ({ key: `${date}-${doctor.id}`, date, doctor, intervals: props.schedule.workingIntervals.find(item => item.date === date && item.doctorId === doctor.id)?.intervals ?? [] }))))
const getRange = (appointment: DeepReadonly<ScheduleAppointmentInterface>, date: string): { start: number; end: number } => {
	const start = ScheduleCalendar.getLocal(appointment.startsAt, props.schedule.clinic.timezone)
	const end = ScheduleCalendar.getLocal(appointment.endsAt, props.schedule.clinic.timezone)
	return { start: start.date < date ? 0 : start.minutes, end: end.date > date ? 1440 : end.minutes }
}
const getAppointments = (doctorId: string, date: string): DeepReadonly<ScheduleAppointmentInterface>[] => props.schedule.appointments.filter(item => {
	const start = ScheduleCalendar.getLocal(item.startsAt, props.schedule.clinic.timezone)
	const end = ScheduleCalendar.getLocal(item.endsAt, props.schedule.clinic.timezone)
	return item.doctorId === doctorId && start.date <= date && (end.date > date || (end.date === date && end.minutes > 0)) && (!props.pendingOnly || item.status === 'PENDING')
})
const bounds = computed(() => {
	const ranges = columns.value.flatMap(column => [...column.intervals, ...getAppointments(column.doctor.id,column.date).map(item => getRange(item,column.date))])
	return { start: Math.floor(Math.min(540,...ranges.map(range => range.start))/60)*60, end: Math.min(1440,Math.ceil(Math.max(1140,...ranges.map(range => range.end))/60)*60) }
})
const hours = computed(() => Array.from({length: (bounds.value.end-bounds.value.start)/60}, (_, index) => bounds.value.start+index*60))
const getPosition = (start: number, end: number): Record<string,string> => ({ top: `${start-bounds.value.start}px`, height: `${Math.max(20,end-start-4)}px` })
const getCards = (doctorId: string, date: string) => {
	const rows = getAppointments(doctorId,date).map(item => ({ item, ...getRange(item,date) })).sort((a,b) => a.start-b.start)
	const groups: typeof rows[] = []
	let groupEnd: number = -1
	for (const row of rows) {
		if (row.start >= groupEnd) groups.push([])
		groups.at(-1)?.push(row)
		groupEnd = Math.max(groupEnd,row.end)
	}
	// Отменённые записи остаются доступны рядом с приёмами на освободившееся время.
	return groups.flatMap(group => {
		const lanes: number[] = []
		const placed = group.map(row => {
			let lane: number = lanes.findIndex(end => end <= row.start)
			if (lane < 0) lane = lanes.length
			lanes[lane] = row.end
			return { ...row, lane }
		})
		return placed.map(row => ({ ...row, style: { ...getPosition(row.start,row.end), left: `calc(${row.lane/lanes.length*100}% + 5px)`, width: `calc(${100/lanes.length}% - 10px)` } }))
	})
}
const isOngoing = (appointment: DeepReadonly<ScheduleAppointmentInterface>): boolean => appointment.status === 'CONFIRMED' && appointment.startsAt <= props.now && appointment.endsAt > props.now
const getTimeLabel = (appointment: DeepReadonly<ScheduleAppointmentInterface>): string => `${ScheduleCalendar.getLocal(appointment.startsAt, props.schedule.clinic.timezone).time}–${ScheduleCalendar.getLocal(appointment.endsAt, props.schedule.clinic.timezone).time}`
const getNowTop = (date: string): number | null => {
	const local = ScheduleCalendar.getLocal(props.now,props.schedule.clinic.timezone)
	return local.date === date && local.minutes >= bounds.value.start && local.minutes < bounds.value.end ? local.minutes-bounds.value.start : null
}
</script>
<template>
	<div class="clinic__grid-scroll" tabindex="0" aria-label="Расписание приёмов, прокручиваемая таблица">
		<div class="clinic__grid" :style="{ gridTemplateColumns: `64px repeat(${columns.length}, minmax(210px, 1fr))` }">
			<div class="clinic__time-column">
				<div class="clinic__doctor-heading" />
				<div class="clinic__time-body" :style="{ height: `${bounds.end-bounds.start}px` }">
					<span v-for="hour in hours" :key="hour" :style="{ top: `${hour-bounds.start}px` }">{{ String(hour/60).padStart(2,'0') }}:00</span>
				</div>
			</div>
			<section v-for="column in columns" :key="column.key" class="clinic__doctor-column" :aria-label="`${column.doctor.fullName}, ${column.date}`">
				<header class="clinic__doctor-heading">
					<span class="clinic__avatar">{{ ScheduleCalendar.getInitials(column.doctor.fullName) }}</span>
					<div>
						<small v-if="schedule.dates.length > 1">{{ ScheduleCalendar.formatDate(column.date,true) }}</small>
						<strong>{{ column.doctor.fullName }}</strong>
						<small>{{ column.doctor.specialty }} · {{ ScheduleCalendar.formatCount(getAppointments(column.doctor.id,column.date).length,'запись','записи','записей') }}</small>
					</div>
				</header>
				<div class="clinic__day-body" :style="{ height: `${bounds.end-bounds.start}px` }">
					<div v-for="interval in column.intervals" :key="interval.start" class="clinic__working-interval" :style="getPosition(interval.start, interval.end)" />
					<button v-for="card in getCards(column.doctor.id,column.date)" :key="card.item.id" class="clinic__appointment" :class="[`clinic__appointment--${card.item.status.toLowerCase()}`, { 'clinic__appointment--compact': card.end-card.start < 45, 'clinic__appointment--ongoing': isOngoing(card.item) }]" :style="card.style" :title="`${getTimeLabel(card.item)} · ${card.item.patientName} · ${card.item.serviceName} · ${statusLabelsConst[card.item.status]}`" @click="emit('select',card.item.id)">
						<span>{{ card.end-card.start < 45 ? ScheduleCalendar.getLocal(card.item.startsAt,schedule.clinic.timezone).time : getTimeLabel(card.item) }}{{ isOngoing(card.item) ? ' · Идёт приём' : '' }}</span>
						<strong>{{ card.item.patientName }}</strong>
						<span v-if="card.end-card.start >= 75">{{ card.item.serviceName }}</span>
						<span class="clinic__sr-only">{{ statusLabelsConst[card.item.status] }}</span>
					</button>
					<div v-if="getNowTop(column.date) !== null" class="clinic__now-line" :style="{ top: `${getNowTop(column.date)}px` }" aria-label="Текущее время" />
				</div>
			</section>
		</div>
	</div>
</template>
