export const UserRole = {
	Employee: 'employee',
	Manager: 'manager',
} as const

export type UserRole = (typeof UserRole)[keyof typeof UserRole]
