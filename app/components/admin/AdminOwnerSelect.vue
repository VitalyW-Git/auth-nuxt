<script setup lang="ts">
import type { AdminOwnerOptionInterface } from '~/types/admin/interface/AdminOwnerOptionInterface'

const props = defineProps<{
	modelValue: AdminOwnerOptionInterface | null
	owners: readonly AdminOwnerOptionInterface[]
	isLoading: boolean
	isDisabled?: boolean
}>()
const emit = defineEmits<{
	'update:modelValue': [owner: AdminOwnerOptionInterface | null]
	search: [search: string]
}>()
const options = computed((): readonly AdminOwnerOptionInterface[] => {
	const selected = props.modelValue
	return selected && !props.owners.some(owner => owner.id === selected.id)
		? [selected, ...props.owners]
		: props.owners
})
const getOwnerLabel = (owner: AdminOwnerOptionInterface): string => {
	const contact = owner.email ?? owner.phone ?? owner.id
	return owner.name ? `${owner.name} · ${contact}` : contact
}
const ownerRules = [(owner: AdminOwnerOptionInterface | null): boolean | string => !!owner?.id || 'Выберите владельца клиники']
const onSelect = (owner: AdminOwnerOptionInterface | null): void => emit('update:modelValue', owner)
const onSearch = (search: string): void => {
	if (props.modelValue && search === getOwnerLabel(props.modelValue)) return
	emit('search', search)
}
</script>

<template>
	<v-autocomplete
		:model-value="modelValue"
		:items="options"
		:item-title="getOwnerLabel"
		item-value="id"
		return-object
		no-filter
		clearable
		label="Владелец кабинета клиники"
		autocomplete="off"
		hint="Найдите существующего пользователя по имени, email или телефону"
		persistent-hint
		no-data-text="Пользователи не найдены"
		variant="outlined"
		:loading="isLoading"
		:disabled="isDisabled"
		:rules="ownerRules"
		@update:model-value="onSelect"
		@update:search="onSearch"
	/>
</template>
