<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import FilterSelect from '@/components/filter-select/FilterSelect.vue'
import LongTextCell from '@/components/long-text-cell/LongTextCell.vue'
import PageHeader from '@/components/page-header/PageHeader.vue'
import PageLayout from '@/components/page-layout/PageLayout.vue'
import PagePagination from '@/components/page-pagination/PagePagination.vue'
import EventDetailsDialog from '@/components/event-details-dialog/EventDetailsDialog.vue'
import RequestCreateDialog from '@/components/request-create-dialog/RequestCreateDialog.vue'
import TableActionButtons from '@/components/table-action-buttons/TableActionButtons.vue'
import { UserRole } from '@/constants/role'
import { EventsRouteQuery, Routes } from '@/constants/router'
import { getRouteQueryParam } from '@/lib/route-query'
import { useEventsStore } from '@/store/events'
import { useMyRequestsStore } from '@/store/my_requests'
import { useSessionStore } from '@/store/session'
import type { AvailableEvent } from '@/model/events'
import type { DataTableHeader } from 'vuetify'

const eventActions = [
	{ key: 'apply', title: 'Подать заявку', disabledTitle: 'Заявка на данное мероприятие уже создана', icon: 'send' },
] as const

function isActionEnabled(event: AvailableEvent): boolean {
	return !event.existRequestId
}

const route = useRoute()
const eventsStore = useEventsStore()
const requestsStore = useMyRequestsStore()
const { currentRole } = storeToRefs(useSessionStore())

const canApply = computed(() => currentRole.value === UserRole.Employee)

const headers = computed<DataTableHeader[]>(() => {
	const columns: DataTableHeader[] = [
		{ title: 'Название', key: 'name', minWidth: 180, fixed: true },
		{ title: 'Провайдер', key: 'provider', minWidth: 180 },
		{ title: 'Стоимость', key: 'cost', minWidth: 150 },
		{ title: 'Дата начала', key: 'startDate', minWidth: 150 },
		{ title: 'Дата окончания', key: 'finishDate', minWidth: 150 },
	]

	if (canApply.value) {
		columns.push({ title: '', key: 'apply', sortable: false, minWidth: 150, align: 'center', fixed: 'end' })
	}

	return columns
})
const {
	items,
	page,
	pageSize,
	pageCount,
	total,
	sortBy,
	filterOptions,
} = storeToRefs(eventsStore)
const {
	isRequestDialogOpen,
	selectedEvent,
} = storeToRefs(requestsStore)

function openEventDetailsFromQuery(): void {
	const eventId = getRouteQueryParam(route.query, EventsRouteQuery.EventId)

	if (eventId == null) {
		return
	}

	void eventsStore.openEventDetailsById(eventId)
}

onMounted(() => {
	void eventsStore.loadEvents()
	void eventsStore.loadFilterOptions()
	openEventDetailsFromQuery()
})

watch(
	() => route.query[EventsRouteQuery.EventId],
	() => {
		if (route.name === Routes.Events.name) {
			openEventDetailsFromQuery()
		}
	},
)

watch(currentRole, () => {
	if (route.name !== Routes.Events.name) {
		return
	}

	void eventsStore.loadEvents()
	void eventsStore.loadFilterOptions()
	openEventDetailsFromQuery()
})

function onEventRowClick(_event: Event, row: { item: AvailableEvent }): void {
	void eventsStore.openEventDetailsDialog(row.item)
}

function onChangePage(nextPage: number): void {
	void eventsStore.setPage(nextPage)
}

function onChangePageSize(nextPageSize: number): void {
	void eventsStore.setPageSize(nextPageSize)
}

function onExportExcel(): void {
	void eventsStore.exportExcel()
}

function onSaveDraft(justification: string): void {
	void requestsStore.saveDraft(justification)
}

function onSubmitRequest(justification: string): void {
	void requestsStore.submitRequest(justification)
}

function onEventActionClick(event: AvailableEvent, action: (typeof eventActions)[number]): void {
	if (!isActionEnabled(event)) {
		return
	}

	if (action.key === 'apply') {
		requestsStore.openRequestDialog(event)
	}
}
</script>

<template>
	<PageLayout class="overflow-y-auto">
		<template #header>
			<PageHeader
				:title="Routes.Events.title"
				description="Выберите программу, сравните стоимость и сроки и подайте заявку."
				:export-handler="onExportExcel"
			/>
		</template>

		<VRow class="flex-grow-0">
			<VCol cols="12" md="6">
				<FilterSelect
					:model-value="eventsStore.getFilterValue('name')"
					:items="filterOptions.name ?? []"
					label="Название"
					@update:model-value="eventsStore.setFilterField('name', $event)"
				/>
			</VCol>
			<VCol cols="12" md="6">
				<FilterSelect
					:model-value="eventsStore.getFilterValue('provider')"
					:items="filterOptions.provider ?? []"
					label="Провайдер"
					@update:model-value="eventsStore.setFilterField('provider', $event)"
				/>
			</VCol>
	 
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="eventsStore.getFilterValue('cost')"
					:items="filterOptions.cost ?? []"
					label="Стоимость"
					@update:model-value="eventsStore.setFilterField('cost', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="eventsStore.getFilterValue('startDate')"
					:items="filterOptions.startDate ?? []"
					label="Дата начала"
					@update:model-value="eventsStore.setFilterField('startDate', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="eventsStore.getFilterValue('finishDate')"
					:items="filterOptions.finishDate ?? []"
					label="Дата окончания"
					@update:model-value="eventsStore.setFilterField('finishDate', $event)"
				/>
			</VCol>
		</VRow>

		<VDataTableServer
			class="border rounded-lg overflow-hidden flex-1-1-0"
			gridlines="all"
			height="100%"
			fixed-header
			:headers="headers"
			:header-props="{ class: 'bg-surface-light font-weight-bold' }"
			:items="items"
			:items-length="total"
			:items-per-page="-1"
			:sort-by="sortBy"
			hide-default-footer
			item-value="id"
			no-data-text="Нет доступных мероприятий"
			@update:sort-by="eventsStore.setSortBy"
			@click:row="onEventRowClick"
		>
			<template #[`item.name`]="{ item }">
				<LongTextCell
					:text="item.name"
				/>
			</template>
			<template #[`item.provider`]="{ item }">
				<LongTextCell
					:text="item.provider"
				/>
			</template>
			<template #[`item.apply`]="{ item }">
				<TableActionButtons
					:actions="eventActions"
					:is-enabled="() => isActionEnabled(item)"
					@click="onEventActionClick(item, $event)"
				/>
			</template>
		</VDataTableServer>

		<template #pagination>
			<PagePagination
				:page="page"
				:page-size="pageSize"
				:page-count="pageCount"
				@change-page="onChangePage"
				@change-page-size="onChangePageSize"
			/>
		</template>
	</PageLayout>

	<EventDetailsDialog />
	<RequestCreateDialog
		v-model="isRequestDialogOpen"
		:event="selectedEvent"
		@save-draft="onSaveDraft"
		@submit="onSubmitRequest"
	/>
</template>
