export interface BudgetTransfer {
	createDate: string | null
	operation: string | null
	sum: string | null
	requestId: string | null
	requestCreateDate: string | null
	eventId: string | null
	eventName: string | null
	personId: string | null
	personFullname: string | null
	total: number | null
}

export interface BudgetTransferFilters {
	createDate: string[] | null
	operation: string[] | null
	sum: string[] | null
	requestId: string[] | null
	requestCreateDate: string[] | null
	eventId: string[] | null
	eventName: string[] | null
	personId: string[] | null
	personFullname: string[] | null
}
