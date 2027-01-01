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
	RequestsForApprove: {
		path: '/requests-for-approve',
		name: 'requests-for-approve',
		title: 'Заявки на согласование',
		nav: true,
	},
	AllRequests: {
		path: '/all-requests',
		name: 'all-requests',
		title: 'Все заявки',
		nav: true,
	},
	Budget: {
		path: '/budget',
		name: 'budget',
		title: 'Бюджет',
		nav: true,
	},
} as const

export const EventsRouteQuery = {
	EventId: 'eventId',
} as const

export const MyRequestsRouteQuery = {
	RequestId: 'requestId',
} as const

export const RequestsForApproveRouteQuery = {
	RequestId: 'requestId',
} as const

export const AllRequestsRouteQuery = {
	RequestId: 'requestId',
} as const
