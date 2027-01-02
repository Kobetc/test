import { apiListCall, apiObjectCall } from '@/api/client'
import type { ApiExportRequestParams, ApiListRequestParams, ApiObjectRequest, ApiResponse, ExcelFile } from '@/model/api'
import type { CancelRequestParams, CreatedRequest, CreateRequestParams, Request, RequestFilters, UpdateRequestParams } from '@/model/request'
import type { UserRole } from '@/model/role'

export function getRequestData(role: UserRole, request: ApiObjectRequest): Promise<ApiResponse<Request>> {
	return apiObjectCall<Request>({
		class: 'my_requests',
		action: 'getRequestData',
		role,
		data: request,
	})
}

export function getRequestsData(
	role: UserRole,
	request: ApiListRequestParams<RequestFilters>,
): Promise<ApiResponse<Request[]>> {
	return apiListCall<Request>({
		class: 'my_requests',
		action: 'getRequestsData',
		role,
		data: request,
	})
}

export function getRequestFilters(role: UserRole): Promise<ApiResponse<RequestFilters>> {
	return apiObjectCall<RequestFilters>({
		class: 'my_requests',
		action: 'getRequestFilters',
		role,
	})
}

export function createRequest(role: UserRole, request: CreateRequestParams): Promise<ApiResponse<CreatedRequest>> {
	return apiObjectCall<CreatedRequest>({
		class: 'my_requests',
		action: 'createRequest',
		role,
		data: request,
	})
}

export function exportRequestsExcel(
	role: UserRole,
	request: ApiExportRequestParams<RequestFilters>,
): Promise<ApiResponse<ExcelFile>> {
	return apiObjectCall<ExcelFile>({
		class: 'my_requests',
		action: 'exportRequestsExcel',
		role,
		data: request,
	})
}

export function updateRequest(
	role: UserRole,
	request: UpdateRequestParams,
): Promise<ApiResponse<Pick<Request, 'id' | 'workflowState'>>> {
	return apiObjectCall<Pick<Request, 'id' | 'workflowState'>>({
		class: 'my_requests',
		action: 'updateRequest',
		role,
		data: request,
	})
}

export function cancelRequest(
	role: UserRole,
	request: CancelRequestParams,
): Promise<ApiResponse<Pick<Request, 'id' | 'workflowState'>>> {
	return apiObjectCall<Pick<Request, 'id' | 'workflowState'>>({
		class: 'my_requests',
		action: 'cancelRequest',
		role,
		data: request,
	})
}
