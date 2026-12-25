import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { THEME_STORAGE_KEY } from '@/constants/storage'
import { getStoredValue, setStoredValue } from '@/lib/localStorage'
import { vuetify } from '@/plugins/vuetify'
import type { ThemeName } from '@/model/theme'

function readStoredTheme(): ThemeName | null {
	const value = getStoredValue(THEME_STORAGE_KEY)
	if (value === 'light' || value === 'dark') {
		return value
	}
	return null
}

function systemTheme(): ThemeName {
	return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export const useThemeStore = defineStore('theme', () => {
	const name = ref<ThemeName>(readStoredTheme() ?? systemTheme())
	const isDark = computed(() => name.value === 'dark')

	function apply(themeName: ThemeName): void {
		name.value = themeName
		void vuetify.theme.change(themeName)
		setStoredValue(THEME_STORAGE_KEY, themeName)
	}

	function toggle(): void {
		apply(name.value === 'dark' ? 'light' : 'dark')
	}

	function init(): void {
		apply(name.value)
	}

	return { name, isDark, apply, toggle, init }
})
