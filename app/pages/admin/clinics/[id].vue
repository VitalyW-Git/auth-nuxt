<script setup lang="ts">
definePageMeta({ middleware: ['auth', 'admin'], key: route => route.path })
const route = useRoute()
const clinicId = computed((): string => typeof route.params.id === 'string' ? route.params.id : '')
</script>

<template>
	<AdminClinicEditor v-if="clinicId" :clinic-id="clinicId" />
	<AdminShell v-else><v-alert type="error">Не указан идентификатор клиники</v-alert><v-btn to="/admin/clinics" variant="text">К списку клиник</v-btn></AdminShell>
</template>
