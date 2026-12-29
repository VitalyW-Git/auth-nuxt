<script setup lang="ts">
import type { AdminCityOptionInterface } from '~/types/admin/interface/AdminCityOptionInterface'

const props = defineProps<{
	modelValue: string
	cities: readonly AdminCityOptionInterface[]
	isLoading: boolean
	isDisabled?: boolean
}>()
const emit = defineEmits<{
	'update:modelValue': [city: string]
	search: [search: string]
}>()
const options = computed((): readonly AdminCityOptionInterface[] => props.modelValue && !props.cities.some(city => city.value === props.modelValue)
	? [{ value: props.modelValue }, ...props.cities]
	: props.cities)
const cityRules = [(value: string | null): boolean | string => !!value || 'Выберите город из подсказок']
const onSelect = (value: string | null): void => emit('update:modelValue', value ?? '')
const onSearch = (search: string): void => {
	if (search === props.modelValue) return
	emit('search', search)
}
</script>

<template>
	<v-autocomplete
		:model-value="modelValue"
		:items="options"
		item-title="value"
		item-value="value"
		no-filter
		clearable
		label="Город"
		autocomplete="address-level2"
		no-data-text="Введите название города для поиска"
		variant="outlined"
		:loading="isLoading"
		:disabled="isDisabled"
		:rules="cityRules"
		@update:model-value="onSelect"
		@update:search="onSearch"
	/>
</template>
