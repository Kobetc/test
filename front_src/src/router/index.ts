import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/pages/HomePage.vue'
import EventsPage from '@/pages/EventsPage.vue'
import MyRequestsPage from '@/pages/MyRequestsPage.vue'
import AllRequestsPage from '@/pages/AllRequestsPage.vue'
import RequestsForApprovePage from '@/pages/RequestsForApprovePage.vue'
import BudgetsPage from '@/pages/BudgetsPage.vue'
import { RouterHistoryBase, Routes } from '@/constants/router'
import { useSessionStore } from '@/store/session'

import type { UserRole } from '@/model/nav'

declare module 'vue-router' {
	interface RouteMeta {
		title?: string
		roles?: UserRole[]
		nav?: boolean
	}
}

const historyBase = import.meta.env.DEV ? import.meta.env.BASE_URL : RouterHistoryBase
let sessionLoad: Promise<void> | null = null

async function ensureSessionLoaded(): Promise<void> {
	const sessionStore = useSessionStore()

	if (sessionStore.user != null) {
		return
	}

	if (sessionLoad == null) {
		sessionLoad = sessionStore.loadCurrentUser().catch(() => undefined)
	}

	await sessionLoad
}

export const router = createRouter({
	history: createWebHistory(historyBase),
	routes: [
		{
			path: Routes.Home.path,
			name: Routes.Home.name,
			component: HomePage,
			meta: {
				title: Routes.Home.title,
				roles: [...Routes.Home.roles],
				nav: Routes.Home.nav,
			},
		},
		{
			path: Routes.Events.path,
			name: Routes.Events.name,
			component: EventsPage,
			meta: {
				title: Routes.Events.title,
				roles: [...Routes.Events.roles],
				nav: Routes.Events.nav,
			},
		},
		{
			path: Routes.MyRequests.path,
			name: Routes.MyRequests.name,
			component: MyRequestsPage,
			meta: {
				title: Routes.MyRequests.title,
				roles: [...Routes.MyRequests.roles],
				nav: Routes.MyRequests.nav,
			},
		},
		{
			path: Routes.RequestsForApprove.path,
			name: Routes.RequestsForApprove.name,
			component: RequestsForApprovePage,
			meta: {
				title: Routes.RequestsForApprove.title,
				roles: [...Routes.RequestsForApprove.roles],
				nav: Routes.RequestsForApprove.nav,
			},
		},
		{
			path: Routes.AllRequests.path,
			name: Routes.AllRequests.name,
			component: AllRequestsPage,
			meta: {
				title: Routes.AllRequests.title,
				roles: [...Routes.AllRequests.roles],
				nav: Routes.AllRequests.nav,
			},
		},
		{
			path: Routes.Budget.path,
			name: Routes.Budget.name,
			component: BudgetsPage,
			meta: {
				title: Routes.Budget.title,
				roles: [...Routes.Budget.roles],
				nav: Routes.Budget.nav,
			},
		},
	],
})

router.beforeEach(async (to) => {
	await ensureSessionLoaded()

	const currentRole = useSessionStore().currentRole
	const routeRoles = to.meta.roles

	if (routeRoles != null && !routeRoles.includes(currentRole)) {
		return { name: Routes.Home.name }
	}
})
