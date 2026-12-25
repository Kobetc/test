import { apiListCall, apiObjectCall } from '@/api/client'
import type { ApiListRequestParams, ApiResponse } from '@/model/api'
import type { AvailableEvent, AvailableEventFilters } from '@/model/events'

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
