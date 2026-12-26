<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useThemeStore } from '@/store/theme'

const themeStore = useThemeStore()
const { isDark } = storeToRefs(themeStore)
</script>

<template>
	<VBtn
		:aria-label="isDark ? 'Светлая тема' : 'Тёмная тема'"
		icon
		variant="text"
		@click="themeStore.toggle"
	>
		<VIcon :icon="isDark ? 'sunny' : 'bedtime'" />
	</VBtn>
</template>
