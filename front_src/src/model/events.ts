export interface AvailableEvent {
	id: string | null
	name: string | null
	provider: string | null
	cost: string | null
	startDate: string | null
	finishDate: string | null
	existRequestId: string | null
	total: number | null
}

export interface AvailableEventFilters {
	name: string[] | null
	provider: string[] | null
	cost: string[] | null
	startDate: string[] | null
	finishDate: string[] | null
}
