import type { UserRole } from '@/model/role'
import type { RouteRecordRaw } from 'vue-router'

export function getVisibleNavRoutes(routes: readonly RouteRecordRaw[], currentRole: UserRole): RouteRecordRaw[] {
	return routes.filter((route) => {
		if (!route.meta?.nav || !route.meta.title || !route.meta.roles) {
			return false
		}

		return route.meta.roles.includes(currentRole)
	})
}
