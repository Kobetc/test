<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useNotifyStore } from '@/store/notify'

const notifyStore = useNotifyStore()
const { messages } = storeToRefs(notifyStore)
</script>

<template>
	<VSnackbarQueue
		v-model="messages"
		class="notify-host"
		location="bottom"
		:total-visible="5"
		:timeout="3000"
		width="100%"
		max-width="100%"
		min-width="100%"
	/>
</template>

<style>
.v-snackbar__wrapper.bg-success {
	color: var(--v-theme-on-background) !important;
	opacity: 0.8 !important;
}

.v-snackbar__wrapper.bg-error {
	color: var(--v-theme-on-background) !important;
	opacity: 0.8 !important;
}

.v-snackbar__wrapper.bg-warning {
	color: var(--v-theme-on-background) !important;
	opacity: 0.8 !important;
}

.v-snackbar__wrapper.bg-info {
	color: var(--v-theme-on-background) !important;
	opacity: 0.8 !important;
}
</style>
