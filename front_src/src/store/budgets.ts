import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { exportTransfersExcel, getTransferFilters, getTransfersData } from '@/api/budgets'
import type { ApiExportRequestParams } from '@/model/api'
import type { BudgetTransfer, BudgetTransferFilters } from '@/model/budget'

export const useBudgetsStore = defineStore('budgets', () => {
	const items = ref<BudgetTransfer[]>([])
	const total = ref(0)
	const page = ref(1)
	const pageSize = ref(10)
	const sortField = ref<string | undefined>(undefined)
	const sortDirection = ref<'asc' | 'desc' | undefined>(undefined)
	const selectedFilters = ref<BudgetTransferFilters>({
		createDate: [],
		operation: [],
		sum: [],
		requestId: [],
		requestCreateDate: [],
		eventId: [],
		eventName: [],
		personId: [],
		personFullname: [],
	})
	const filterOptions = ref<BudgetTransferFilters>({
		createDate: [],
		operation: [],
		sum: [],
		requestId: [],
		requestCreateDate: [],
		eventId: [],
		eventName: [],
		personId: [],
		personFullname: [],
	})

	const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value) || 1))
	const sortBy = computed(() => {
		if (sortField.value == null || sortDirection.value == null) {
			return []
		}

		return [{ key: sortField.value, order: sortDirection.value }]
	})

	function getCommonRequestParams(): ApiExportRequestParams<BudgetTransferFilters> {
		return {
			sortField: sortField.value,
			sortDirection: sortDirection.value,
			createDate: selectedFilters.value.createDate ?? [],
			operation: selectedFilters.value.operation ?? [],
			sum: selectedFilters.value.sum ?? [],
			requestId: selectedFilters.value.requestId ?? [],
			requestCreateDate: selectedFilters.value.requestCreateDate ?? [],
			eventId: selectedFilters.value.eventId ?? [],
			eventName: selectedFilters.value.eventName ?? [],
			personId: selectedFilters.value.personId ?? [],
			personFullname: selectedFilters.value.personFullname ?? [],
		}
	}

	async function loadTransfers(): Promise<void> {
		const response = await getTransfersData({
			page: page.value,
			pageSize: pageSize.value,
			...getCommonRequestParams(),
		})

		items.value = response.result ?? []
		total.value = response.result?.[0]?.total ?? 0
	}

	async function exportExcel(): Promise<void> {
		const response = await exportTransfersExcel(getCommonRequestParams())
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
		const response = await getTransferFilters()

		filterOptions.value = {
			createDate: (response.result?.createDate ?? []).map((value) => (value ?? '')).filter((value) => !!value),
			operation: (response.result?.operation ?? []).map((value) => (value ?? '')).filter((value) => !!value),
			sum: (response.result?.sum ?? []).map((value) => (value ?? '')).filter((value) => !!value),
			requestId: (response.result?.requestId ?? []).map((value) => (value ?? '')).filter((value) => !!value),
			requestCreateDate: (response.result?.requestCreateDate ?? []).map((value) => (value ?? '')).filter((value) => !!value),
			eventId: (response.result?.eventId ?? []).map((value) => (value ?? '')).filter((value) => !!value),
			eventName: (response.result?.eventName ?? []).map((value) => (value ?? '')).filter((value) => !!value),
			personId: (response.result?.personId ?? []).map((value) => (value ?? '')).filter((value) => !!value),
			personFullname: (response.result?.personFullname ?? []).map((value) => (value ?? '')).filter((value) => !!value),
		}
	}

	function getFilterValue(field: keyof BudgetTransferFilters): string[] {
		return selectedFilters.value[field] ?? []
	}

	async function setFilterField(
		field: keyof BudgetTransferFilters,
		value: string[] | null,
	): Promise<void> {
		selectedFilters.value = {
			...selectedFilters.value,
			[field]: (value ?? []).filter((item) => item !== ''),
		}
		page.value = 1
		await loadTransfers()
	}

	async function setPage(nextPage: number): Promise<void> {
		page.value = nextPage
		await loadTransfers()
	}

	async function setPageSize(nextPageSize: number): Promise<void> {
		pageSize.value = nextPageSize
		page.value = 1
		await loadTransfers()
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

		await loadTransfers()
	}

	return {
		items,
		total,
		page,
		pageSize,
		pageCount,
		sortBy,
		filterOptions,
		loadTransfers,
		loadFilterOptions,
		exportExcel,
		getFilterValue,
		setFilterField,
		setPage,
		setPageSize,
		setSortBy,
	}
})
