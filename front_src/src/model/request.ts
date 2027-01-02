import type { RequestWorkflowState } from '@/constants/request'

export type RequestWorkflowState = (typeof RequestWorkflowState)[keyof typeof RequestWorkflowState]

export interface CreateRequestParams {
	eventId: string
	justification: string
	workflowState: RequestWorkflowState
}

export interface RequestWriteParams {
	requestId: string
	eventId: string
	justification: string
	workflowState: RequestWorkflowState
}

export type UpdateRequestParams = Pick<RequestWriteParams, 'requestId' | 'justification' | 'workflowState'> & {
	reason?: string
}

export type CancelRequestParams = Pick<RequestWriteParams, 'requestId'>

export interface CreatedRequest {
	id: string | null
	workflowState: RequestWorkflowState | null
}

export interface Request {
	id: string | null
	eventId: string | null
	name: string | null
	provider: string | null
	cost: string | null
	startDate: string | null
	finishDate: string | null
	createDate: string | null
	workflowState: string | null
	workflowStateName: string | null
	justification: string | null
	reason: string | null
	total: number | null
}

export interface RequestForApprove extends Request {
	approvedBossFullname: string | null
	approvedBossDate: string | null
	approvedEduFullname: string | null
	approvedEduDate: string | null
}

export interface RequestFilters {
	name: string[] | null
	provider: string[] | null
	cost: string[] | null
	startDate: string[] | null
	finishDate: string[] | null
	createDate: string[] | null
	workflowStateName: string[] | null
}
