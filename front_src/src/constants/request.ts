export const RequestWorkflowState = {
	Draft: 'draft',
	OnApprove: 'on_approve',
} as const

export const RequestStatus = {
	Draft: 'draft',
	OnApprove: 'on_approve',
	ApprovedBoss: 'approved_boss',
	ApprovedEdu: 'approved_edu',
	Rejected: 'rejected',
	Cancelled: 'cancelled',
	Paid: 'paid',
	InTraining: 'in_training',
	TrainingDone: 'training_done',
} as const

export const RequestStatusColor = {
	[RequestStatus.Draft]: 'warning',
	[RequestStatus.OnApprove]: 'warning',
	[RequestStatus.ApprovedBoss]: 'info',
	[RequestStatus.ApprovedEdu]: 'info',
	[RequestStatus.InTraining]: 'info',
	[RequestStatus.Paid]: 'success',
	[RequestStatus.TrainingDone]: 'success',
	[RequestStatus.Rejected]: 'error',
	[RequestStatus.Cancelled]: 'error',
} as const

export const RequestStatusName = {
	[RequestStatus.Draft]: 'Черновик',
	[RequestStatus.OnApprove]: 'На согласовании',
	[RequestStatus.ApprovedBoss]: 'Согласовано Руководителем',
	[RequestStatus.ApprovedEdu]: 'Согласовано Отделом Обучения',
	[RequestStatus.Rejected]: 'Отклонено',
	[RequestStatus.Cancelled]: 'Отменена',
	[RequestStatus.Paid]: 'Оплачено',
	[RequestStatus.InTraining]: 'На обучении',
	[RequestStatus.TrainingDone]: 'Обучение пройдено',
} as const satisfies Record<(typeof RequestStatus)[keyof typeof RequestStatus], string>

export function getRequestStatusName(workflowState: string | null): string {
	const code = workflowState ?? ''

	if (code in RequestStatusName) {
		return RequestStatusName[code as keyof typeof RequestStatusName]
	}

	return code
}
