import { apiListCall, apiObjectCall } from '@/api/client'
import type { ApiExportRequestParams, ApiListRequestParams, ApiObjectRequest, ApiResponse, ExcelFile } from '@/model/api'
import type { Request, RequestFilters, RequestForApprove, UpdateRequestParams } from '@/model/request'
import type { UserRole } from '@/model/role'

export function getRequestData(role: UserRole, request: ApiObjectRequest): Promise<ApiResponse<RequestForApprove>> {
	return apiObjectCall<RequestForApprove>({
		class: 'requests_for_approve',
		action: 'getRequestData',
		role,
		data: request,
	})
}

export function getRequestsData(
	role: UserRole,
	request: ApiListRequestParams<RequestFilters>,
): Promise<ApiResponse<RequestForApprove[]>> {
	return apiListCall<RequestForApprove>({
		class: 'requests_for_approve',
		action: 'getRequestsData',
		role,
		data: request,
	})
}

export function getRequestFilters(role: UserRole): Promise<ApiResponse<RequestFilters>> {
	return apiObjectCall<RequestFilters>({
		class: 'requests_for_approve',
		action: 'getRequestFilters',
		role,
	})
}

export function exportRequestsExcel(
	role: UserRole,
	request: ApiExportRequestParams<RequestFilters>,
): Promise<ApiResponse<ExcelFile>> {
	return apiObjectCall<ExcelFile>({
		class: 'requests_for_approve',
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
		class: 'requests_for_approve',
		action: 'updateRequest',
		role,
		data: request,
	})
}
