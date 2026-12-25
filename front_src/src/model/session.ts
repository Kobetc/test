import type { UserRole } from '@/model/nav'

export interface CurrentUser {
	id: string | null
	fullname: string | null
	email: string | null
	role?: UserRole | null
}
