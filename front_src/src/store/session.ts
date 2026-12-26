import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getCurrentUser, logoutCurrentUser } from '@/api/session'
import { UserRole as UserRoleCode } from '@/constants/role'
import type { CurrentUser } from '@/model/session'
import type { UserRole } from '@/model/role'

export const useSessionStore = defineStore('session', () => {
	const user = ref<CurrentUser | null>(null)
	const roles = ref<UserRole[]>(["Employee"])
	const currentRole = ref<UserRole>(UserRoleCode.Employee)

	async function loadCurrentUser(): Promise<void> {
		const currentUser = await getCurrentUser()

		if (currentUser == null) {
			user.value = null
			return
		}

		user.value = currentUser ?? null
		roles.value = currentUser?.roles ?? ["Employee"]
		currentRole.value = UserRoleCode.Employee
	}

	async function logout(): Promise<void> {
		await logoutCurrentUser()
		user.value = null
		currentRole.value = UserRoleCode.Employee
	}

	function setCurrentRole(nextRole: UserRole): void {
		if (!roles.value.includes(nextRole)) {
			return
		}

		currentRole.value = nextRole
	}

	return { user, roles, currentRole, loadCurrentUser, logout, setCurrentRole }
})
