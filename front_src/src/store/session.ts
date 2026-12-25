import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getCurrentUser, logoutCurrentUser } from '@/api/session'
import type { CurrentUser } from '@/model/session'

export const useSessionStore = defineStore('session', () => {
	const user = ref<CurrentUser | null>(null)

	async function loadCurrentUser(): Promise<void> {
		user.value = await getCurrentUser()
	}

	async function logout(): Promise<void> {
		await logoutCurrentUser()
		user.value = null
	}

	return { user, loadCurrentUser, logout }
})
