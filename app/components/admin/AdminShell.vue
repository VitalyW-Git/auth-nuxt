<script setup lang="ts">
const { user } = useAuth()
const initials = computed((): string => (user.value?.name ?? 'Администратор').split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase())
</script>

<template>
	<div class="admin">
		<aside class="admin__sidebar" aria-label="Администрирование сервиса">
			<NuxtLink class="admin__brand" to="/dashboard/settings">
				<span class="admin__brand-mark" />
				<span>Кабинет сервиса</span>
			</NuxtLink>
			<p class="admin__sidebar-title">Администрирование</p>
			<nav aria-label="Разделы админ-панели">
				<NuxtLink class="admin__nav-item" to="/admin/clinics">
					<v-icon icon="mdi-hospital-building" />
					Клиники
				</NuxtLink>
			</nav>
			<p class="admin__sidebar-note">Панель администратора сервиса</p>
			<NuxtLink class="admin__account" to="/dashboard/settings">
				<span class="admin__avatar">{{ initials }}</span>
				<span>{{ user?.name ?? 'Мой профиль' }}<small>Администратор сервиса</small></span>
			</NuxtLink>
		</aside>
		<div class="admin__content"><slot /></div>
	</div>
</template>

<style lang="scss" src="~/assets/styles/admin.scss"></style>
