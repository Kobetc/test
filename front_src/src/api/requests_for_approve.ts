import { apiListCall, apiObjectCall } from '@/api/client'
import type { ApiExportRequestParams, ApiListRequestParams, ApiObjectRequest, ApiResponse, ExcelFile } from '@/model/api'
import type {  Request, RequestFilters, UpdateRequestParams } from '@/model/request'

export function getRequestData(request: ApiObjectRequest): Promise<ApiResponse<Request>> {
	return apiObjectCall<Request>({
		class: 'requests_for_approve',
		action: 'getRequestData',
		data: request,
	})
}

export function getRequestsData(
	request: ApiListRequestParams<RequestFilters>,
): Promise<ApiResponse<Request[]>> {
	return apiListCall<Request>({
		class: 'requests_for_approve',
		action: 'getRequestsData',
		data: request,
	})
}

export function getRequestFilters(): Promise<ApiResponse<RequestFilters>> {
	return apiObjectCall<RequestFilters>({
		class: 'requests_for_approve',
		action: 'getRequestFilters',
	})
}

export function exportRequestsExcel(
	request: ApiExportRequestParams<RequestFilters>,
): Promise<ApiResponse<ExcelFile>> {
	return apiObjectCall<ExcelFile>({
		class: 'requests_for_approve',
		action: 'exportRequestsExcel',
		data: request,
	})
}

export function updateRequest(
	request: UpdateRequestParams,
): Promise<ApiResponse<Pick<Request, 'id' | 'workflowState'>>> {
	return apiObjectCall<Pick<Request, 'id' | 'workflowState'>>({
		class: 'requests_for_approve',
		action: 'updateRequest',
		data: request,
	})
}
