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
		<VIcon>
			<svg
				v-if="isDark"
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="1.75"
			>
				<circle
					cx="12"
					cy="12"
					r="4"
				/>
				<path d="M12 3v1.6M12 19.4V21M4.9 4.9l1.1 1.1M18 18l1.1 1.1M3 12h1.6M19.4 12H21M4.9 19.1 6 18M18 6l1.1-1.1" />
			</svg>
			<svg
				v-else
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="1.75"
			>
				<path d="M20.5 14.2A8.2 8.2 0 1 1 9.8 3.5 6.6 6.6 0 0 0 20.5 14.2z" />
			</svg>
		</VIcon>
	</VBtn>
</template>
