<script setup lang="ts">
import type { OAuthProviderType } from '~/types/auth/type/OAuthProviderType'

const emit = defineEmits<{
	error: [messages: string[]]
}>()

const { loginWithOAuth } = useAuth()

const loadingProvider = ref<OAuthProviderType | null>(null)

const providersConst: { id: OAuthProviderType, title: string, letter: string }[] = [
	{ id: 'google', title: 'Google', letter: 'G' },
	{ id: 'yandex', title: 'Яндекс', letter: 'Я' }
]

// При успехе браузер уходит со страницы, поэтому индикатор сбрасывается только при ошибке.
const onClick = async (provider: OAuthProviderType): Promise<void> => {
	emit('error', [])
	loadingProvider.value = provider
	try {
		await loginWithOAuth(provider)
	} catch (error) {
		emit('error', extractApiErrors(error))
		loadingProvider.value = null
	}
}
</script>

<template>
	<div class="auth__divider">или</div>

	<div class="auth__oauth">
		<v-btn
			v-for="provider in providersConst"
			:key="provider.id"
			variant="outlined"
			size="x-large"
			class="auth__oauth-btn"
			:class="`auth__oauth-btn--${provider.id}`"
			:loading="loadingProvider === provider.id"
			:disabled="loadingProvider !== null"
			@click="onClick(provider.id)"
		>
			<span class="auth__oauth-letter">{{ provider.letter }}</span>
			{{ provider.title }}
		</v-btn>
	</div>
</template>
