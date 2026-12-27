import { UserRole } from "./role"

export const RouterHistoryBase = '/test_sait/'

export const RouteRoles = [UserRole.Employee, UserRole.TrainingResponsible, UserRole.SubdivisionManager, UserRole.SuperAdmin,] as const

export const Routes = {
	Home: {
		path: '/',
		name: 'home',
		title: 'Главная',
		nav: true,
	},
	Events: {
		path: '/events',
		name: 'events',
		title: 'Доступные обучающие мероприятия',
		nav: true,
	},
	MyRequests: {
		path: '/my-requests',
		name: 'my-requests',
		title: 'Мои заявки',
		nav: true,
	},
	AllRequests: {
		path: '/all-requests',
		name: 'all-requests',
		title: 'Все заявки',
		nav: true,
	},
} as const

export const EventsRouteQuery = {
	EventId: 'eventId',
} as const

export const MyRequestsRouteQuery = {
	RequestId: 'requestId',
} as const
