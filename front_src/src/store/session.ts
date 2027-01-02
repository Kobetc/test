import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getCurrentUser, logoutCurrentUser } from '@/api/session'
import { RolePriority, UserRole as UserRoleCode } from '@/constants/role'
import type { CurrentUser } from '@/model/session'
import type { UserRole } from '@/model/role'

export const useSessionStore = defineStore('session', () => {
	const user = ref<CurrentUser | null>(null)
	const roles = ref<UserRole[]>([])
	const currentRole = ref<UserRole>(UserRoleCode.Anonymous)

	function pickDefaultRole(userRoles: UserRole[]): UserRole {
		for (const role of RolePriority) {
			if (userRoles.includes(role)) {
				return role
			}
		}

		return UserRoleCode.Anonymous
	}

	async function loadCurrentUser(): Promise<void> {
		const currentUser = await getCurrentUser(currentRole.value)

		if (currentUser == null) {
			user.value = null
			roles.value = []
			currentRole.value = UserRoleCode.Anonymous
			return
		}

		user.value = currentUser
		roles.value = currentUser.roles ?? []
		currentRole.value = pickDefaultRole(roles.value)
	}

	async function logout(): Promise<void> {
		await logoutCurrentUser(currentRole.value)
		user.value = null
		roles.value = []
		currentRole.value = UserRoleCode.Anonymous
	}

	function setCurrentRole(nextRole: UserRole): void {
		if (!roles.value.includes(nextRole)) {
			return
		}

		currentRole.value = nextRole
	}

	return { user, roles, currentRole, loadCurrentUser, logout, setCurrentRole }
})
