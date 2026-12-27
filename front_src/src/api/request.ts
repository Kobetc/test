import { apiListCall, apiObjectCall } from '@/api/client'
import type { ApiExportRequestParams, ApiListRequestParams, ApiObjectRequest, ApiResponse, ExcelFile } from '@/model/api'
import type { AllRequestFilters, AllRequestListItem } from '@/model/all_request'
import type { CancelRequestParams, CreatedRequest, CreateRequestParams, Request, RequestFilters, UpdateRequestParams } from '@/model/request'

export function getAllRequestsData(
	request: ApiListRequestParams<AllRequestFilters>,
): Promise<ApiResponse<AllRequestListItem[]>> {
	return apiListCall<AllRequestListItem>({
		class: 'all_requests',
		action: 'getRequestsData',
		data: request,
	})
}

export function getAllRequestFilters(): Promise<ApiResponse<AllRequestFilters>> {
	return apiObjectCall<AllRequestFilters>({
		class: 'all_requests',
		action: 'getRequestFilters',
	})
}

export function exportAllRequestsExcel(
	request: ApiExportRequestParams<AllRequestFilters>,
): Promise<ApiResponse<ExcelFile>> {
	return apiObjectCall<ExcelFile>({
		class: 'all_requests',
		action: 'exportRequestsExcel',
		data: request,
	})
}

export function getRequestData(request: ApiObjectRequest): Promise<ApiResponse<Request>> {
	return apiObjectCall<Request>({
		class: 'requests',
		action: 'getRequestData',
		data: request,
	})
}

export function getRequestsData(
	request: ApiListRequestParams<RequestFilters>,
): Promise<ApiResponse<Request[]>> {
	return apiListCall<Request>({
		class: 'requests',
		action: 'getRequestsData',
		data: request,
	})
}

export function getRequestFilters(): Promise<ApiResponse<RequestFilters>> {
	return apiObjectCall<RequestFilters>({
		class: 'requests',
		action: 'getRequestFilters',
	})
}

export function createRequest(request: CreateRequestParams): Promise<ApiResponse<CreatedRequest>> {
	return apiObjectCall<CreatedRequest>({
		class: 'requests',
		action: 'createRequest',
		data: request,
	})
}

export function exportRequestsExcel(
	request: ApiExportRequestParams<RequestFilters>,
): Promise<ApiResponse<ExcelFile>> {
	return apiObjectCall<ExcelFile>({
		class: 'requests',
		action: 'exportRequestsExcel',
		data: request,
	})
}

export function updateRequest(
	request: UpdateRequestParams,
): Promise<ApiResponse<Pick<Request, 'id' | 'workflowState'>>> {
	return apiObjectCall<Pick<Request, 'id' | 'workflowState'>>({
		class: 'requests',
		action: 'updateRequest',
		data: request,
	})
}

export function cancelRequest(
	request: CancelRequestParams,
): Promise<ApiResponse<Pick<Request, 'id' | 'workflowState'>>> {
	return apiObjectCall<Pick<Request, 'id' | 'workflowState'>>({
		class: 'requests',
		action: 'cancelRequest',
		data: request,
	})
}
