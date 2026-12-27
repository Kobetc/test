import { computed, ref } from 'vue'
import type { ApiExportRequestParams, ApiListRequestParams, ApiResponse, ExcelFile } from '@/model/api'

export type CommonListSortDirection = 'asc' | 'desc'

export interface CommonListSortByItem {
	key: string
	order?: boolean | CommonListSortDirection
}

type FiltersRequestShape<TFilters extends object> = {
	[K in keyof TFilters]: string[]
}

export function toFilterValues(values: string[] | null | undefined): string[] {
	return (values ?? []).map((value) => value ?? '').filter((value) => value !== '')
}

function buildFiltersRequestParams<TFilters extends object>(
	filters: TFilters,
): FiltersRequestShape<TFilters> {
	const params = {} as FiltersRequestShape<TFilters>

	for (const key of Object.keys(filters) as (keyof TFilters)[]) {
		const raw = filters[key] as string[] | null | undefined
		params[key] = (raw ?? []).filter((item) => item !== '') as FiltersRequestShape<TFilters>[keyof TFilters]
	}

	return params
}

function downloadExcelFile(file: ExcelFile | null | undefined): void {
	const downloadUrl = file?.download_url ?? ''

	if (downloadUrl === '') {
		return
	}

	const link = document.createElement('a')
	link.href = downloadUrl
	link.download = file?.file_name ?? ''
	link.click()
}

export interface UseCommonListStoreOptions<
	TItem extends { total?: number | null },
	TFilters extends object,
> {
	createEmptyFilters: () => TFilters
	fetchItems: (
		params: ApiListRequestParams<FiltersRequestShape<TFilters>>,
	) => Promise<ApiResponse<TItem[] | null>>
	fetchFilterOptions?: () => Promise<ApiResponse<Partial<TFilters> | null>>
	exportItemsExcel?: (
		params: ApiExportRequestParams<FiltersRequestShape<TFilters>>,
	) => Promise<ApiResponse<ExcelFile | null>>
	initialPageSize?: number
	extractTotal?: (items: TItem[]) => number
}


export function useCommonListStore<
	TItem extends { total?: number | null },
	TFilters extends object,
>(options: UseCommonListStoreOptions<TItem, TFilters>) {
	const {
		createEmptyFilters,
		fetchItems,
		fetchFilterOptions,
		exportItemsExcel,
		initialPageSize = 10,
		extractTotal = (rows) => rows[0]?.total ?? 0,
	} = options

	const items = ref<TItem[]>([])
	const total = ref(0)
	const page = ref(1)
	const pageSize = ref(initialPageSize)
	const sortField = ref<string | undefined>(undefined)
	const sortDirection = ref<CommonListSortDirection | undefined>(undefined)
	const selectedFilters = ref(createEmptyFilters())
	const filterOptions = ref(createEmptyFilters())

	const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value) || 1))
	const sortBy = computed(() => {
		if (sortField.value == null || sortDirection.value == null) {
			return []
		}

		return [{ key: sortField.value, order: sortDirection.value }]
	})

	function getListParams(): ApiExportRequestParams<FiltersRequestShape<TFilters>> {
		const filterParams = buildFiltersRequestParams(selectedFilters.value)

		return {
			...filterParams,
			sortField: sortField.value,
			sortDirection: sortDirection.value,
		} as ApiExportRequestParams<FiltersRequestShape<TFilters>>
	}

	async function loadItems(): Promise<void> {
		const response = await fetchItems({
			page: page.value,
			pageSize: pageSize.value,
			...getListParams(),
		})

		const rows = response.result ?? []
		items.value = rows
		total.value = extractTotal(rows)
	}

	async function loadFilterOptionsList(): Promise<void> {
		if (fetchFilterOptions == null) {
			return
		}

		const response = await fetchFilterOptions()
		const empty = createEmptyFilters()
		const next = { ...empty }

		for (const key of Object.keys(empty) as (keyof TFilters)[]) {
			const raw = response.result?.[key] as string[] | null | undefined
			next[key] = toFilterValues(raw ?? null) as TFilters[keyof TFilters]
		}

		filterOptions.value = next
	}

	async function exportExcel(): Promise<void> {
		if (exportItemsExcel == null) {
			return
		}

		const response = await exportItemsExcel(getListParams())
		downloadExcelFile(response.result)
	}

	function getFilterValue(field: keyof TFilters): string[] {
		const value = selectedFilters.value[field] as string[] | null | undefined

		return value ?? []
	}

	async function setFilterField(
		field: keyof TFilters,
		value: string[] | null,
	): Promise<void> {
		selectedFilters.value = {
			...selectedFilters.value,
			[field]: (value ?? []).filter((item) => item !== ''),
		} as TFilters
		page.value = 1
		await loadItems()
	}

	async function setPage(nextPage: number): Promise<void> {
		page.value = nextPage
		await loadItems()
	}

	async function setPageSize(nextPageSize: number): Promise<void> {
		pageSize.value = nextPageSize
		page.value = 1
		await loadItems()
	}

	async function setSortBy(nextSortBy: CommonListSortByItem[]): Promise<void> {
		const nextSort = nextSortBy[0]

		if (nextSort == null) {
			sortField.value = undefined
			sortDirection.value = undefined
		}
		else {
			sortField.value = nextSort.key
			sortDirection.value = nextSort.order === 'desc' ? 'desc' : 'asc'
		}

		await loadItems()
	}

	return {
		items,
		total,
		page,
		pageSize,
		pageCount,
		sortBy,
		selectedFilters,
		filterOptions,
		getListParams,
		loadItems,
		loadFilterOptions: loadFilterOptionsList,
		exportExcel,
		getFilterValue,
		setFilterField,
		setPage,
		setPageSize,
		setSortBy,
	}
}