import type { Request, RequestFilters } from '@/model/request'

export interface RequestWorkflowLogEntry {
	createDate: string | null
	personId: string | null
	personFullname: string | null
	beginState: string | null
	finishState: string | null
}

export type AllRequestWorkflowLogField = RequestWorkflowLogEntry[] | string | null

export interface AllRequest extends Request {
	personName: string | null
	firstname: string | null
	lastname: string | null
	middlename: string | null
	position_name: string | null
	pict_url: string | null
	workflowLog: RequestWorkflowLogEntry[]
}

export type AllRequestListItem = Omit<AllRequest, 'workflowLog'> & {
	workflowLog: AllRequestWorkflowLogField
}

export interface AllRequestFilters extends RequestFilters {
	personName: string[] | null
}