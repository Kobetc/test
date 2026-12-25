import { apiObjectCall } from '@/api/client'
import type { CurrentUser } from '@/model/session'

export async function getCurrentUser(): Promise<CurrentUser | null> {
	const response = await apiObjectCall<CurrentUser>({
		class: 'session',
		action: 'getCurrentUser',
	})
	return response.result
}
export async function logoutCurrentUser(): Promise<void> {
	await apiObjectCall({
		class: 'session',
		action: 'logout',
	})
}
