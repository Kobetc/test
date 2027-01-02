import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { exportAvailableEventsExcel, getAvailableEventData, getAvailableEventFilters, getAvailableEventsData } from '@/api/events'
import { useMyRequestsStore } from '@/store/my_requests'
import { useSessionStore } from '@/store/session'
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
	const viewedEvent = ref<AvailableEvent | null>(null)
	const isEventDetailsDialogOpen = ref(false)
	const isEventDetailsLoadErrorOpen = ref(false)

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
		const response = await getAvailableEventsData(useSessionStore().currentRole, {
			page: page.value,
			pageSize: pageSize.value,
			...getCommonRequestParams(),
		})

		items.value = response.result ?? []
		total.value = response.result?.[0]?.total ?? 0
	}

	async function exportExcel(): Promise<void> {
		const response = await exportAvailableEventsExcel(useSessionStore().currentRole, getCommonRequestParams())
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
		const response = await getAvailableEventFilters(useSessionStore().currentRole)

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
		selectedFilters.value = {
			...selectedFilters.value,
			[field]: (value ?? []).filter((item) => item !== ''),
		}
		page.value = 1
		await loadEvents()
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

		await loadEvents()
	}

	async function openEventDetailsById(eventId: string): Promise<void> {
		if (eventId === '') {
			return
		}

		viewedEvent.value = null
		isEventDetailsDialogOpen.value = false
		isEventDetailsLoadErrorOpen.value = false

		try {
			const response = await getAvailableEventData(useSessionStore().currentRole, { id: eventId })

			if (response.result == null) {
				isEventDetailsLoadErrorOpen.value = true
				return
			}

			viewedEvent.value = response.result
			isEventDetailsDialogOpen.value = true
		}
		catch {
			isEventDetailsLoadErrorOpen.value = true
		}
	}

	async function openEventDetailsDialog(event: AvailableEvent): Promise<void> {
		const eventId = event.id

		if (eventId == null || eventId === '') {
			return
		}

		await openEventDetailsById(eventId)
	}

	function applyFromEventDetails(): void {
		const event = viewedEvent.value

		if (event == null || event.id == null || event.id === '') {
			return
		}

		isEventDetailsDialogOpen.value = false
		useMyRequestsStore().openRequestDialog(event)
	}

	return {
		items,
		total,
		page,
		pageSize,
		pageCount,
		sortBy,
		filterOptions,
		viewedEvent,
		isEventDetailsDialogOpen,
		isEventDetailsLoadErrorOpen,
		loadEvents,
		loadFilterOptions,
		exportExcel,
		getFilterValue,
		setFilterField,
		setPage,
		setPageSize,
		setSortBy,
		openEventDetailsById,
		openEventDetailsDialog,
		applyFromEventDetails,
	}
})
