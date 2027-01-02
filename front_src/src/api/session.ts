import { apiObjectCall } from '@/api/client'
import type { CurrentUser } from '@/model/session'
import type { UserRole } from '@/model/role'

export async function getCurrentUser(role: UserRole): Promise<CurrentUser | null> {
	const response = await apiObjectCall<CurrentUser>({
		class: 'session',
		action: 'getCurrentUser',
		role,
	})
	return response.result
}
export async function logoutCurrentUser(role: UserRole): Promise<void> {
	await apiObjectCall({
		class: 'session',
		action: 'logout',
		role,
	})
}
