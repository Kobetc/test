export const UserRole = {
	SuperAdmin: 'SuperAdmin',
	SubdivisionManager: 'SubdivisionManager',
	TrainingResponsible: 'TrainingResponsible',
	Employee: 'Employee',
} as const


export const roleTitles = {
	[UserRole.SuperAdmin]: 'Суперадмин',
	[UserRole.SubdivisionManager]: 'Руководитель подразделения',
	[UserRole.TrainingResponsible]: 'Ответственный за обучение',
	[UserRole.Employee]: 'Сотрудник',
} as const