import type { RouteRecordRaw } from 'vue-router'
import type { UserRole } from '@/model/nav'

export function getVisibleNavRoutes(routes: readonly RouteRecordRaw[], role: UserRole | null): RouteRecordRaw[] {
	return routes.filter((route) => {
		if (!route.meta?.nav || !route.meta.title) {
			return false
		}

		if (role == null || !route.meta.roles) {
			return true
		}

		return route.meta.roles.includes(role)
	})
}
