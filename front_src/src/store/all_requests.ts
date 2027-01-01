import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { exportAllRequestsExcel, getAllRequestData, getAllRequestFilters, getAllRequestsData } from '@/api/all_requests'
import type { ApiExportRequestParams } from '@/model/api'
import type {
	AllRequest,
	AllRequestFilters,
	AllRequestWorkflowLogField,
	RequestWorkflowLogEntry,
} from '@/model/all_request'

function parseWorkflowLogField(value: AllRequestWorkflowLogField): RequestWorkflowLogEntry[] {
	if (Array.isArray(value)) {
		return value
	}

	if (typeof value !== 'string' || value === '') {
		return []
	}

	try {
		const parsed = JSON.parse(value) as RequestWorkflowLogEntry[]

		return Array.isArray(parsed) ? parsed : []
	}
	catch {
		return []
	}
}

function emptyAllRequestFilters(): AllRequestFilters {
	return {
		personName: [],
		name: [],
		provider: [],
		cost: [],
		startDate: [],
		finishDate: [],
		createDate: [],
		workflowStateName: [],
	}
}

function toFilterValues(values: string[] | null | undefined): string[] {
	return (values ?? []).map((value) => value ?? '').filter((value) => value !== '')
}

export const useAllRequestsStore = defineStore('all_requests', () => {
	const items = ref<AllRequest[]>([])
	const total = ref(0)
	const page = ref(1)
	const pageSize = ref(10)
	const sortField = ref<string | undefined>(undefined)
	const sortDirection = ref<'asc' | 'desc' | undefined>(undefined)
	const selectedFilters = ref<AllRequestFilters>(emptyAllRequestFilters())
	const filterOptions = ref<AllRequestFilters>(emptyAllRequestFilters())
	const viewedRequest = ref<AllRequest | null>(null)
	const isAllRequestDetailsDialogOpen = ref(false)
	const isAllRequestDetailsLoadErrorOpen = ref(false)

	const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value) || 1))
	const sortBy = computed(() => {
		if (sortField.value == null || sortDirection.value == null) {
			return []
		}

		return [{ key: sortField.value, order: sortDirection.value }]
	})

	function getListParams(): ApiExportRequestParams<AllRequestFilters> {
		return {
			sortField: sortField.value,
			sortDirection: sortDirection.value,
			personName: selectedFilters.value.personName ?? [],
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
		const response = await getAllRequestsData({
			page: page.value,
			pageSize: pageSize.value,
			...getListParams(),
		})

		items.value = (response.result ?? []).map((row) => ({
			...row,
			workflowLog: parseWorkflowLogField(row.workflowLog),
		}))
		total.value = response.result?.[0]?.total ?? 0
	}

	async function exportExcel(): Promise<void> {
		const response = await exportAllRequestsExcel(getListParams())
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
		const response = await getAllRequestFilters()

		filterOptions.value = {
			personName: toFilterValues(response.result?.personName),
			name: toFilterValues(response.result?.name),
			provider: toFilterValues(response.result?.provider),
			cost: toFilterValues(response.result?.cost),
			startDate: toFilterValues(response.result?.startDate),
			finishDate: toFilterValues(response.result?.finishDate),
			createDate: toFilterValues(response.result?.createDate),
			workflowStateName: toFilterValues(response.result?.workflowStateName),
		}
	}

	function getFilterValue(field: keyof AllRequestFilters): string[] {
		return selectedFilters.value[field] ?? []
	}

	async function setFilterField(
		field: keyof AllRequestFilters,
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

	function openAllRequestDetailsDialog(request: AllRequest): void {
		viewedRequest.value = request
		isAllRequestDetailsDialogOpen.value = true
	}

	async function openAllRequestDetailsById(requestId: string): Promise<void> {
		if (requestId === '') {
			return
		}

		viewedRequest.value = null
		isAllRequestDetailsDialogOpen.value = false
		isAllRequestDetailsLoadErrorOpen.value = false

		try {
			const response = await getAllRequestData({ id: requestId })

			if (response.result == null) {
				isAllRequestDetailsLoadErrorOpen.value = true
				return
			}

			viewedRequest.value = {
				...response.result,
				workflowLog: parseWorkflowLogField(response.result.workflowLog),
			}
			isAllRequestDetailsDialogOpen.value = true
		}
		catch {
			isAllRequestDetailsLoadErrorOpen.value = true
		}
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

	return {
		items,
		total,
		page,
		pageSize,
		pageCount,
		sortBy,
		filterOptions,
		viewedRequest,
		isAllRequestDetailsDialogOpen,
		isAllRequestDetailsLoadErrorOpen,
		openAllRequestDetailsDialog,
		openAllRequestDetailsById,
		loadRequests,
		loadFilterOptions,
		exportExcel,
		getFilterValue,
		setFilterField,
		setPage,
		setPageSize,
		setSortBy,
	}
})