import { createRouter, createWebHistory } from 'vue-router'
import ApplyPage from '@/pages/ApplyPage.vue'
import HomePage from '@/pages/HomePage.vue'
import EventsPage from '@/pages/EventsPage.vue'
import MyRequestsPage from '@/pages/MyRequestsPage.vue'
import { RouteRoles, RouterHistoryBase, Routes } from '@/constants/router'

import type { UserRole } from '@/model/nav'

declare module 'vue-router' {
	interface RouteMeta {
		title?: string
		roles?: UserRole[]
		nav?: boolean
	}
}

const historyBase = import.meta.env.DEV ? import.meta.env.BASE_URL : RouterHistoryBase

export const router = createRouter({
	history: createWebHistory(historyBase),
	routes: [
		{
			path: Routes.Home.path,
			name: Routes.Home.name,
			component: HomePage,
			meta: {
				title: Routes.Home.title,
				roles: [...RouteRoles],
				nav: Routes.Home.nav,
			},
		},
		{
			path: Routes.Evants.path,
			name: Routes.Evants.name,
			component: EventsPage,
			meta: {
				title: Routes.Evants.title,
				roles: [...RouteRoles],
				nav: Routes.Evants.nav,
			},
		},
		{
			path: Routes.Apply.path,
			name: Routes.Apply.name,
			component: ApplyPage,
			meta: {
				title: Routes.Apply.title,
				roles: [...RouteRoles],
				nav: Routes.Apply.nav,
			},
		},
		{
			path: Routes.MyRequests.path,
			name: Routes.MyRequests.name,
			component: MyRequestsPage,
			meta: {
				title: Routes.MyRequests.title,
				roles: [...RouteRoles],
				nav: Routes.MyRequests.nav,
			},
		},
	],
})
