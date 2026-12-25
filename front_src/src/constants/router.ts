import { UserRole } from '@/model/nav'

export const RouterHistoryBase = '/test_sait/'

export const RouteRoles = [UserRole.Employee, UserRole.Manager] as const

export const Routes = {
	Home: {
		path: '/',
		name: 'home',
		title: 'Главная',
		nav: true,
	},
	Evants: {
		path: '/evants',
		name: 'evants',
		title: 'Доступные обучающие мероприятия',
		nav: true,
	},
	Apply: {
		path: '/apply',
		name: 'apply',
		title: 'Подать заявку',
		nav: true,
	},
	MyRequests: {
		path: '/my-requests',
		name: 'my-requests',
		title: 'Мои заявки',
		nav: true,
	},
} as const
