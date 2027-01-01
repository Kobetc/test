import { apiListCall, apiObjectCall } from '@/api/client'
import type { ApiExportRequestParams, ApiListRequestParams, ApiObjectRequest, ApiResponse, ExcelFile } from '@/model/api'
import type { AllRequestFilters, AllRequestListItem } from '@/model/all_request'

export function getAllRequestData(request: ApiObjectRequest): Promise<ApiResponse<AllRequestListItem>> {
	return apiObjectCall<AllRequestListItem>({
		class: 'all_requests',
		action: 'getRequestData',
		data: request,
	})
}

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