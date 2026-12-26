import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { exportAvailableEventsExcel, getAvailableEventFilters, getAvailableEventsData } from '@/api/events'
import type { ApiExportRequestParams } from '@/model/api'
import type { AvailableEvent, AvailableEventFilters } from '@/model/events'

export const useEventsStore = defineStore('events', () => {
	const items = ref<AvailableEvent[]>([])
	const total = ref(0)
	const page = ref(1)
	const pageSize = ref(10)
	const sortField = ref<string | undefined>(undefined)
	const sortDirection = ref<'asc' | 'desc' | undefined>(undefined)
	const selectedFilters = ref<AvailableEventFilters>({
		name: [],
		provider: [],
		cost: [],
		startDate: [],
		finishDate: [],
	})
	const filterOptions = ref<AvailableEventFilters>({
		name: [],
		provider: [],
		cost: [],
		startDate: [],
		finishDate: [],
	})

	const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value) || 1))
	const sortBy = computed(() => {
		if (sortField.value == null || sortDirection.value == null) {
			return []
		}

		return [{ key: sortField.value, order: sortDirection.value }]
	})

	function getCommonRequestParams(): ApiExportRequestParams<AvailableEventFilters> {
		return {
			sortField: sortField.value,
			sortDirection: sortDirection.value,
			name: selectedFilters.value.name ?? [],
			provider: selectedFilters.value.provider ?? [],
			cost: selectedFilters.value.cost ?? [],
			startDate: selectedFilters.value.startDate ?? [],
			finishDate: selectedFilters.value.finishDate ?? [],
		}
	}

	async function loadEvents(): Promise<void> {
		const response = await getAvailableEventsData({
			page: page.value,
			pageSize: pageSize.value,
			...getCommonRequestParams(),
		})

		items.value = response.result ?? []
		total.value = response.result?.[0]?.total ?? 0
	}

	async function exportExcel(): Promise<void> {
		const response = await exportAvailableEventsExcel(getCommonRequestParams())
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
		const response = await getAvailableEventFilters()

		filterOptions.value = {
			name: (response.result?.name ?? []).map((value) => (value ?? "")).filter(value => !!value),
			provider: (response.result?.provider ?? []).map((value) => (value ?? "")).filter(value => !!value),
			cost: (response.result?.cost ?? []).map((value) => (value ?? "")).filter(value => !!value),
			startDate: (response.result?.startDate ?? []).map((value) => (value ?? "")).filter(value => !!value),
			finishDate: (response.result?.finishDate ?? []).map((value) => (value ?? "")).filter(value => !!value),
		}
	}

	function getFilterValue(field: keyof AvailableEventFilters): string[] {
		return selectedFilters.value[field] ?? []
	}

	async function setFilterField(
		field: keyof AvailableEventFilters,
		value: string[] | null,
	): Promise<void> {
		await setSelectedFilters({
			...selectedFilters.value,
			[field]: (value ?? []).filter((item) => item !== ''),
		})
	}

	async function setPage(nextPage: number): Promise<void> {
		page.value = nextPage
		await loadEvents()
	}

	async function setPageSize(nextPageSize: number): Promise<void> {
		pageSize.value = nextPageSize
		page.value = 1
		await loadEvents()
	}

	async function setSort(
		nextSortField: string | undefined,
		nextSortDirection: 'asc' | 'desc' | undefined,
	): Promise<void> {
		sortField.value = nextSortField
		sortDirection.value = nextSortDirection
		await loadEvents()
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

	async function setSelectedFilters(nextFilters: AvailableEventFilters): Promise<void> {
		selectedFilters.value = nextFilters
		page.value = 1
		await loadEvents()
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
		loadEvents,
		loadFilterOptions,
		exportExcel,
		getFilterValue,
		setFilterField,
		setPage,
		setPageSize,
		setSort,
		setSortBy,
		setSelectedFilters,
	}
})
