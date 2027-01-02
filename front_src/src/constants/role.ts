export const UserRole = {
	Employee: 'Employee',
	SubdivisionManager: 'SubdivisionManager',
	TrainingResponsible: 'TrainingResponsible',
	Curator: 'Curator',
	Observer: 'Observer',
	Anonymous: 'Anonymous',
} as const


export const roleTitles = {
	[UserRole.Employee]: 'Сотрудник',
	[UserRole.SubdivisionManager]: 'Руководитель подразделения',
	[UserRole.TrainingResponsible]: 'Ответственный за обучение',
	[UserRole.Curator]: 'Куратор',
	[UserRole.Observer]: 'Наблюдатель за обучением',
	[UserRole.Anonymous]: 'Анонимный пользователь',
} as const

export const RolePriority = [
	UserRole.Employee,
	UserRole.SubdivisionManager,
	UserRole.TrainingResponsible,
	UserRole.Curator,
	UserRole.Observer,
] as const
