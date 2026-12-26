import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { cancelRequest as cancelRequestApi, createRequest as createRequestApi, exportRequestsExcel, getRequestFilters, getRequestsData, updateRequest as updateRequestApi } from '@/api/request'
import { RequestWorkflowState } from '@/constants/request'
import type { ApiExportRequestParams } from '@/model/api'
import type { AvailableEvent } from '@/model/events'
import type { CreatedRequest, CreateRequestParams, Request, RequestFilters, RequestWorkflowState as RequestWorkflowStateCode } from '@/model/request'
import { useEventsStore } from '@/store/events'

function emptyRequestFilters(): RequestFilters {
	return {
		name: [],
		provider: [],
		cost: [],
		startDate: [],
		finishDate: [],
		createDate: [],
		workflowStateName: [],
	}
}

function toFilterValues(values: string[] | null): string[] {
	return (values ?? []).map((value) => value ?? '').filter((value) => value !== '')
}

export const useRequestsStore = defineStore('requests', () => {
	const items = ref<Request[]>([])
	const total = ref(0)
	const page = ref(1)
	const pageSize = ref(10)
	const sortField = ref<string | undefined>(undefined)
	const sortDirection = ref<'asc' | 'desc' | undefined>(undefined)
	const selectedFilters = ref<RequestFilters>(emptyRequestFilters())
	const filterOptions = ref<RequestFilters>(emptyRequestFilters())
	const selectedEvent = ref<AvailableEvent | null>(null)
	const isRequestDialogOpen = ref(false)
	const selectedRequest = ref<Request | null>(null)
	const isRequestEditDialogOpen = ref(false)
	const isRequestCancelDialogOpen = ref(false)

	const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value) || 1))
	const sortBy = computed(() => {
		if (sortField.value == null || sortDirection.value == null) {
			return []
		}

		return [{ key: sortField.value, order: sortDirection.value }]
	})

	function getListParams(): ApiExportRequestParams<RequestFilters> {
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
		const response = await getRequestsData({
			page: page.value,
			pageSize: pageSize.value,
			...getListParams(),
		})

		items.value = response.result ?? []
		total.value = response.result?.[0]?.total ?? 0
	}

	async function exportExcel(): Promise<void> {
		const response = await exportRequestsExcel(getListParams())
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
		const response = await getRequestFilters()

		filterOptions.value = {
			name: toFilterValues(response.result?.name ?? []),
			provider: toFilterValues(response.result?.provider ?? []),
			cost: toFilterValues(response.result?.cost ?? []),
			startDate: toFilterValues(response.result?.startDate ?? []),
			finishDate: toFilterValues(response.result?.finishDate ?? []),
			createDate: toFilterValues(response.result?.createDate ?? []),
			workflowStateName: toFilterValues(response.result?.workflowStateName ?? []),
		}
	}

	function getFilterValue(field: keyof RequestFilters): string[] {
		return selectedFilters.value[field] ?? []
	}

	async function setFilterField(
		field: keyof RequestFilters,
		value: string[] | null,
	): Promise<void> {
		await setSelectedFilters({
			...selectedFilters.value,
			[field]: (value ?? []).filter((item) => item !== ''),
		})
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

	async function setSort(
		nextSortField: string | undefined,
		nextSortDirection: 'asc' | 'desc' | undefined,
	): Promise<void> {
		sortField.value = nextSortField
		sortDirection.value = nextSortDirection
		await loadRequests()
	}

	async function setSortBy(
		nextSortBy: { key: string; order?: boolean | 'asc' | 'desc' }[],
	): Promise<void> {
		const nextSort = nextSortBy[0]

		if (nextSort == null) {
			await setSort(undefined, undefined)
			return
		}

		await setSort(nextSort.key, nextSort.order === 'desc' ? 'desc' : 'asc')
	}

	async function setSelectedFilters(nextFilters: RequestFilters): Promise<void> {
		selectedFilters.value = nextFilters
		page.value = 1
		await loadRequests()
	}

	function openRequestDialog(event: AvailableEvent): void {
		if (event.id == null || event.id === '') {
			return
		}

		selectedEvent.value = event
		isRequestDialogOpen.value = true
	}

	function setRequestDialogOpen(isOpen: boolean): void {
		isRequestDialogOpen.value = isOpen
	}

	async function createRequest(request: CreateRequestParams): Promise<CreatedRequest | null> {
		const response = await createRequestApi(request)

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

	function openRequestEditDialog(request: Request): void {
		if (request.id == null || request.id === '' || request.workflowState !== RequestWorkflowState.Draft) {
			return
		}

		selectedRequest.value = request
		isRequestEditDialogOpen.value = true
	}

	function setRequestEditDialogOpen(isOpen: boolean): void {
		isRequestEditDialogOpen.value = isOpen
	}

	function openRequestCancelDialog(request: Request): void {
		if (request.id == null || request.id === '' || request.workflowState !== RequestWorkflowState.Draft) {
			return
		}

		selectedRequest.value = request
		isRequestCancelDialogOpen.value = true
	}

	function setRequestCancelDialogOpen(isOpen: boolean): void {
		isRequestCancelDialogOpen.value = isOpen
	}

	async function updateSelectedRequest(
		justification: string,
		workflowState: RequestWorkflowStateCode,
	): Promise<void> {
		const requestId = selectedRequest.value?.id

		if (requestId == null || requestId === '') {
			return
		}

		await updateRequestApi({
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

		await cancelRequestApi({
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
		sortField,
		sortDirection,
		sortBy,
		selectedFilters,
		filterOptions,
		selectedEvent,
		isRequestDialogOpen,
		selectedRequest,
		isRequestEditDialogOpen,
		isRequestCancelDialogOpen,
		loadRequests,
		loadFilterOptions,
		exportExcel,
		getFilterValue,
		setFilterField,
		setPage,
		setPageSize,
		setSort,
		setSortBy,
		setSelectedFilters,
		openRequestDialog,
		setRequestDialogOpen,
		createRequest,
		saveDraft,
		submitRequest,
		openRequestEditDialog,
		setRequestEditDialogOpen,
		openRequestCancelDialog,
		setRequestCancelDialogOpen,
		saveEditedDraft,
		submitEditedRequest,
		confirmCancelRequest,
	}
})
