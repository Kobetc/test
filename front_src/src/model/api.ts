export type ApiListRequestParams<T extends object = object> =  T & {
	page: number
	pageSize: number
	sortField?: string
	sortDirection?: 'asc' | 'desc'
} 

export type ApiObjectRequest<T extends object = object> = T & {
	id?: string
}

export interface ApiRequest<T = ApiListRequestParams | ApiObjectRequest> {
	class: string
	action: string
	data?: T
}

export interface ApiResponse<T> {
	result: T | null
	code: number | null
	message: string | null
	error: string | null
}
