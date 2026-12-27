import { apiListCall, apiObjectCall } from '@/api/client'
import type { ApiExportRequestParams, ApiListRequestParams, ApiObjectRequest, ApiResponse, ExcelFile } from '@/model/api'
import type { AvailableEvent, AvailableEventFilters } from '@/model/events'

export function getAvailableEventData(
	request: ApiObjectRequest,
): Promise<ApiResponse<AvailableEvent>> {
	return apiObjectCall<AvailableEvent>({
		class: 'events',
		action: 'getAvailableEventData',
		data: request,
	})
}

export function getAvailableEventsData(
	request: ApiListRequestParams<AvailableEventFilters>,
): Promise<ApiResponse<AvailableEvent[]>> {
	return apiListCall<AvailableEvent>({
		class: 'events',
		action: 'getAvailableEventsData',
		data: request,
	})
}

export function getAvailableEventFilters(): Promise<ApiResponse<AvailableEventFilters>> {
	return apiObjectCall<AvailableEventFilters>({
		class: 'events',
		action: 'getAvailableEventFilters',
	})
}

export function exportAvailableEventsExcel(
	request: ApiExportRequestParams<AvailableEventFilters>,
): Promise<ApiResponse<ExcelFile>> {
	return apiObjectCall<ExcelFile>({
		class: 'events',
		action: 'exportAvailableEventsExcel',
		data: request,
	})
}
