import { UserRole } from "./role"

export const RouterHistoryBase = '/test_sait/'

export const Routes = {
	Home: {
		path: '/',
		name: 'home',
		title: 'Главная',
		nav: true,
		roles: [UserRole.Anonymous, UserRole.Employee, UserRole.SubdivisionManager, UserRole.TrainingResponsible, UserRole.Curator, UserRole.Observer],
	},
	Events: {
		path: '/events',
		name: 'events',
		title: 'Доступные обучающие мероприятия',
		nav: true,
		roles: [UserRole.Employee, UserRole.Observer],
	},
	MyRequests: {
		path: '/my-requests',
		name: 'my-requests',
		title: 'Мои заявки',
		nav: true,
		roles: [UserRole.Employee, UserRole.Observer],
	},
	RequestsForApprove: {
		path: '/requests-for-approve',
		name: 'requests-for-approve',
		title: 'Заявки на согласование',
		nav: true,
		roles: [UserRole.SubdivisionManager, UserRole.TrainingResponsible, UserRole.Curator, UserRole.Observer],
	},
	AllRequests: {
		path: '/all-requests',
		name: 'all-requests',
		title: 'Все заявки',
		nav: true,
		roles: [UserRole.SubdivisionManager, UserRole.Observer],
	},
	Budget: {
		path: '/budget',
		name: 'budget',
		title: 'Бюджет',
		nav: true,
		roles: [UserRole.SubdivisionManager, UserRole.TrainingResponsible],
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
