import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { cancelRequest as cancelRequestApi, createRequest as createRequestApi, exportRequestsExcel, getRequestData, getRequestFilters, getRequestsData, updateRequest as updateRequestApi } from '@/api/my_requests'
import { RequestWorkflowState } from '@/constants/request'
import type { ApiExportRequestParams } from '@/model/api'
import type { AvailableEvent } from '@/model/events'
import type { CreatedRequest, CreateRequestParams, Request, RequestFilters, RequestWorkflowState as RequestWorkflowStateCode } from '@/model/request'
import { useEventsStore } from '@/store/events'
import { useSessionStore } from '@/store/session'

export const useMyRequestsStore = defineStore('my_requests', () => {
	const items = ref<Request[]>([])
	const total = ref(0)
	const page = ref(1)
	const pageSize = ref(10)
	const sortField = ref<string | undefined>(undefined)
	const sortDirection = ref<'asc' | 'desc' | undefined>(undefined)
	const selectedFilters = ref<RequestFilters>({
		name: [],
		provider: [],
		cost: [],
		startDate: [],
		finishDate: [],
		createDate: [],
		workflowStateName: [],
	})
	const filterOptions = ref<RequestFilters>({
		name: [],
		provider: [],
		cost: [],
		startDate: [],
		finishDate: [],
		createDate: [],
		workflowStateName: [],
	})
	const selectedEvent = ref<AvailableEvent | null>(null)
	const isRequestDialogOpen = ref(false)
	const selectedRequest = ref<Request | null>(null)
	const viewedRequest = ref<Request | null>(null)
	const isRequestDetailsDialogOpen = ref(false)
	const isRequestDetailsLoadErrorOpen = ref(false)
	const isRequestEditDialogOpen = ref(false)
	const isRequestCancelDialogOpen = ref(false)

	const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value) || 1))
	const sortBy = computed(() => {
		if (sortField.value == null || sortDirection.value == null) {
			return []
		}

		return [{ key: sortField.value, order: sortDirection.value }]
	})

	function getCommonRequestParams(): ApiExportRequestParams<RequestFilters> {
		return {
			sortField: sortField.value,
			sortDirection: sortDirection.value,
			name: selectedFilters.value.name ?? [],
			provider: selectedFilters.value.provider ?? [],
			cost: selectedFilters.value.cost ?? [],
			startDate: selectedFilters.value.startDate ?? [],
			finishDate: selectedFilters.value.finishDate ?? [],
			createDate: selectedFilters.value.createDate ?? [],
			workflowStateName: selectedFilters.value.workflowStateName ?? [],
		}
	}

	async function loadRequests(): Promise<void> {
		const response = await getRequestsData(useSessionStore().currentRole, {
			page: page.value,
			pageSize: pageSize.value,
			...getCommonRequestParams(),
		})

		items.value = response.result ?? []
		total.value = response.result?.[0]?.total ?? 0
	}

	async function exportExcel(): Promise<void> {
		const response = await exportRequestsExcel(useSessionStore().currentRole, getCommonRequestParams())
		const downloadUrl = response.result?.download_url ?? ''

		if (downloadUrl === '') {
			return
		}

		const link = document.createElement('a')
		link.href = downloadUrl
		link.download = response.result?.file_name ?? ''
		link.click()
	}

	async function loadFilterOptions(): Promise<void> {
		const response = await getRequestFilters(useSessionStore().currentRole)

		filterOptions.value = {
			name: (response.result?.name ?? []).map((value) => value ?? '').filter((value) => value !== ''),
			provider: (response.result?.provider ?? []).map((value) => value ?? '').filter((value) => value !== ''),
			cost: (response.result?.cost ?? []).map((value) => value ?? '').filter((value) => value !== ''),
			startDate: (response.result?.startDate ?? []).map((value) => value ?? '').filter((value) => value !== ''),
			finishDate: (response.result?.finishDate ?? []).map((value) => value ?? '').filter((value) => value !== ''),
			createDate: (response.result?.createDate ?? []).map((value) => value ?? '').filter((value) => value !== ''),
			workflowStateName: (response.result?.workflowStateName ?? []).map((value) => value ?? '').filter((value) => value !== ''),
		}
	}

	function getFilterValue(field: keyof RequestFilters): string[] {
		return selectedFilters.value[field] ?? []
	}

	async function setFilterField(
		field: keyof RequestFilters,
		value: string[] | null,
	): Promise<void> {
		selectedFilters.value = {
			...selectedFilters.value,
			[field]: (value ?? []).filter((item) => item !== ''),
		}
		page.value = 1
		await loadRequests()
	}

	async function setPage(nextPage: number): Promise<void> {
		page.value = nextPage
		await loadRequests()
	}

	async function setPageSize(nextPageSize: number): Promise<void> {
		pageSize.value = nextPageSize
		page.value = 1
		await loadRequests()
	}

	async function setSortBy(
		nextSortBy: { key: string; order?: boolean | 'asc' | 'desc' }[],
	): Promise<void> {
		const nextSort = nextSortBy[0]

		if (nextSort == null) {
			sortField.value = undefined
			sortDirection.value = undefined
		}
		else {
			sortField.value = nextSort.key
			sortDirection.value = nextSort.order === 'desc' ? 'desc' : 'asc'
		}

		await loadRequests()
	}

	function openRequestDialog(event: AvailableEvent): void {
		if (event.id == null || event.id === '') {
			return
		}

		selectedEvent.value = event
		isRequestDialogOpen.value = true
	}

	async function createRequest(request: CreateRequestParams): Promise<CreatedRequest | null> {
		const response = await createRequestApi(useSessionStore().currentRole, request)

		return response.result
	}

	async function createRequestForSelectedEvent(
		justification: string,
		workflowState: RequestWorkflowStateCode,
	): Promise<void> {
		const eventId = selectedEvent.value?.id

		if (eventId == null || eventId === '') {
			return
		}

		await createRequest({
			eventId,
			justification,
			workflowState,
		})
		isRequestDialogOpen.value = false
		await useEventsStore().loadEvents()
	}

	async function saveDraft(justification: string): Promise<void> {
		await createRequestForSelectedEvent(justification, RequestWorkflowState.Draft)
	}

	async function submitRequest(justification: string): Promise<void> {
		await createRequestForSelectedEvent(justification, RequestWorkflowState.OnApprove)
	}

	async function openRequestDetailsById(requestId: string): Promise<void> {
		if (requestId === '') {
			return
		}

		viewedRequest.value = null
		isRequestDetailsDialogOpen.value = false
		isRequestDetailsLoadErrorOpen.value = false

		try {
			const response = await getRequestData(useSessionStore().currentRole, { id: requestId })

			if (response.result == null) {
				isRequestDetailsLoadErrorOpen.value = true
				return
			}

			viewedRequest.value = response.result
			isRequestDetailsDialogOpen.value = true
		}
		catch {
			isRequestDetailsLoadErrorOpen.value = true
		}
	}

	async function openRequestDetailsDialog(request: Request): Promise<void> {
		const requestId = request.id

		if (requestId == null || requestId === '') {
			return
		}

		await openRequestDetailsById(requestId)
	}

	function openRequestEditDialog(request: Request): void {
		if (request.id == null || request.id === '' || request.workflowState !== RequestWorkflowState.Draft) {
			return
		}

		selectedRequest.value = request
		isRequestEditDialogOpen.value = true
	}

	function openRequestCancelDialog(request: Request): void {
		if (request.id == null || request.id === '' || (request.workflowState !== RequestWorkflowState.Draft && request.workflowState !== RequestWorkflowState.OnApprove)) {
			return
		}

		selectedRequest.value = request
		isRequestCancelDialogOpen.value = true
	}

	function editFromRequestDetails(): void {
		const request = viewedRequest.value

		isRequestDetailsDialogOpen.value = false

		if (request == null) {
			return
		}

		openRequestEditDialog(request)
	}

	function cancelFromRequestDetails(): void {
		const request = viewedRequest.value

		isRequestDetailsDialogOpen.value = false

		if (request == null) {
			return
		}

		openRequestCancelDialog(request)
	}

	async function updateSelectedRequest(
		justification: string,
		workflowState: RequestWorkflowStateCode,
	): Promise<void> {
		const requestId = selectedRequest.value?.id

		if (requestId == null || requestId === '') {
			return
		}

		await updateRequestApi(useSessionStore().currentRole, {
			requestId,
			justification,
			workflowState,
		})
		isRequestEditDialogOpen.value = false
		await loadRequests()
	}

	async function saveEditedDraft(justification: string): Promise<void> {
		await updateSelectedRequest(justification, RequestWorkflowState.Draft)
	}

	async function submitEditedRequest(justification: string): Promise<void> {
		await updateSelectedRequest(justification, RequestWorkflowState.OnApprove)
	}

	async function confirmCancelRequest(): Promise<void> {
		const requestId = selectedRequest.value?.id

		if (requestId == null || requestId === '') {
			return
		}

		await cancelRequestApi(useSessionStore().currentRole, {
			requestId,
		})
		isRequestCancelDialogOpen.value = false
		await loadRequests()
	}

	return {
		items,
		total,
		page,
		pageSize,
		pageCount,
		sortBy,
		filterOptions,
		selectedEvent,
		isRequestDialogOpen,
		selectedRequest,
		viewedRequest,
		isRequestDetailsDialogOpen,
		isRequestDetailsLoadErrorOpen,
		isRequestEditDialogOpen,
		isRequestCancelDialogOpen,
		loadRequests,
		loadFilterOptions,
		exportExcel,
		getFilterValue,
		setFilterField,
		setPage,
		setPageSize,
		setSortBy,
		openRequestDialog,
		saveDraft,
		submitRequest,
		openRequestDetailsById,
		openRequestDetailsDialog,
		openRequestEditDialog,
		openRequestCancelDialog,
		editFromRequestDetails,
		cancelFromRequestDetails,
		saveEditedDraft,
		submitEditedRequest,
		confirmCancelRequest,
	}
})
