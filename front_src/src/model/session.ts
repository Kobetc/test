import type { UserRole } from "./role"


export interface CurrentUser {
	id: string | null
	fullname: string | null
	email: string | null
	roles: UserRole[]
}
