import { apiListCall, apiObjectCall } from '@/api/client'
import type { ApiExportRequestParams, ApiListRequestParams, ApiObjectRequest, ApiResponse, ExcelFile } from '@/model/api'
import type { AvailableEvent, AvailableEventFilters } from '@/model/events'
import type { UserRole } from '@/model/role'

export function getAvailableEventData(
	role: UserRole,
	request: ApiObjectRequest,
): Promise<ApiResponse<AvailableEvent>> {
	return apiObjectCall<AvailableEvent>({
		class: 'events',
		action: 'getAvailableEventData',
		role,
		data: request,
	})
}

export function getAvailableEventsData(
	role: UserRole,
	request: ApiListRequestParams<AvailableEventFilters>,
): Promise<ApiResponse<AvailableEvent[]>> {
	return apiListCall<AvailableEvent>({
		class: 'events',
		action: 'getAvailableEventsData',
		role,
		data: request,
	})
}

export function getAvailableEventFilters(role: UserRole): Promise<ApiResponse<AvailableEventFilters>> {
	return apiObjectCall<AvailableEventFilters>({
		class: 'events',
		action: 'getAvailableEventFilters',
		role,
	})
}

export function exportAvailableEventsExcel(
	role: UserRole,
	request: ApiExportRequestParams<AvailableEventFilters>,
): Promise<ApiResponse<ExcelFile>> {
	return apiObjectCall<ExcelFile>({
		class: 'events',
		action: 'exportAvailableEventsExcel',
		role,
		data: request,
	})
}
