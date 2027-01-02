export type ApiListRequestParams<T extends object = object> = T & {
	page: number
	pageSize: number
	sortField?: string
	sortDirection?: 'asc' | 'desc'
}

export type ApiExportRequestParams<T extends object = object> = Pick<
	ApiListRequestParams<T>,
	keyof T | 'sortField' | 'sortDirection'
>

export type ApiObjectRequest<T extends object = object> = T & {
	id?: string
}

export interface ApiRequest<T = ApiListRequestParams | ApiExportRequestParams | ApiObjectRequest> {
	class: string
	action: string
	role: string
	data?: T
}

export interface ExcelFile {
	file_id: string | null
	file_name: string | null
	download_url: string | null
}

export interface ApiResponse<T> {
	result: T | null
	code: number | null
	message: string | null
	error: string | null
}
