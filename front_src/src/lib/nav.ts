import type { UserRole } from '@/model/role'
import type { RouteRecordRaw } from 'vue-router'

export function getVisibleNavRoutes(routes: readonly RouteRecordRaw[], currentRole: UserRole | null): RouteRecordRaw[] {
	return routes.filter((route) => {
		if (!route.meta?.nav || !route.meta.title) {
			return false
		}

		if (currentRole == null || !route.meta.roles) {
			return true
		}

		return route.meta.roles.includes(currentRole)
	})
}
