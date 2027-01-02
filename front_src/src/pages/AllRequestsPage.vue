<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import FilterSelect from '@/components/filter-select/FilterSelect.vue'
import LongTextCell from '@/components/long-text-cell/LongTextCell.vue'
import PageHeader from '@/components/page-header/PageHeader.vue'
import PageLayout from '@/components/page-layout/PageLayout.vue'
import PagePagination from '@/components/page-pagination/PagePagination.vue'
import AllRequestDetailsDialog from '@/components/all-request-details-dialog/AllRequestDetailsDialog.vue'
import RequestStatusChip from '@/components/request-status-chip/RequestStatusChip.vue'
import { AllRequestsRouteQuery, Routes } from '@/constants/router'
import { getRouteQueryParam } from '@/lib/route-query'
import { useAllRequestsStore } from '@/store/all_requests'
import type { AllRequest } from '@/model/all_request'
import type { DataTableHeader } from 'vuetify'

const headers: DataTableHeader[] = [
	{ title: 'Сотрудник', key: 'personName', minWidth: 180, fixed: true },
	{ title: 'Название', key: 'name', minWidth: 180 },
	{ title: 'Провайдер', key: 'provider', minWidth: 180 },
	{ title: 'Стоимость', key: 'cost', minWidth: 150 },
	{ title: 'Дата начала', key: 'startDate', minWidth: 150 },
	{ title: 'Дата окончания', key: 'finishDate', minWidth: 150 },
	{ title: 'Дата подачи', key: 'createDate', minWidth: 150 },
	{ title: 'Статус', key: 'workflowStateName', minWidth: 150 },
]

const route = useRoute()
const allRequestsStore = useAllRequestsStore()
const { items, page, pageSize, pageCount, total, sortBy, filterOptions } = storeToRefs(allRequestsStore)

function openRequestDetailsFromQuery(): void {
	const requestId = getRouteQueryParam(route.query, AllRequestsRouteQuery.RequestId)

	if (requestId == null) {
		return
	}

	void allRequestsStore.openAllRequestDetailsById(requestId)
}

onMounted(() => {
	void allRequestsStore.loadRequests()
	void allRequestsStore.loadFilterOptions()
	openRequestDetailsFromQuery()
})

watch(
	() => route.query[AllRequestsRouteQuery.RequestId],
	() => {
		if (route.name === Routes.AllRequests.name) {
			openRequestDetailsFromQuery()
		}
	},
)

function onRequestRowClick(_event: Event, row: { item: AllRequest }): void {
	allRequestsStore.openAllRequestDetailsDialog(row.item)
}

function onChangePage(nextPage: number): void {
	void allRequestsStore.setPage(nextPage)
}

function onChangePageSize(nextPageSize: number): void {
	void allRequestsStore.setPageSize(nextPageSize)
}

function onExportExcel(): void {
	void allRequestsStore.exportExcel()
}
</script>

<template>
	<PageLayout class="overflow-y-auto">
		<template #header>
			<PageHeader
				:title="Routes.AllRequests.title"
				description="История заявок без ограничения по году."
				:export-handler="onExportExcel"
			/>
		</template>

		<VRow class="flex-grow-0">
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="allRequestsStore.getFilterValue('personName')"
					:items="filterOptions.personName ?? []"
					label="Сотрудник"
					@update:model-value="allRequestsStore.setFilterField('personName', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="allRequestsStore.getFilterValue('name')"
					:items="filterOptions.name ?? []"
					label="Название"
					@update:model-value="allRequestsStore.setFilterField('name', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="allRequestsStore.getFilterValue('provider')"
					:items="filterOptions.provider ?? []"
					label="Провайдер"
					@update:model-value="allRequestsStore.setFilterField('provider', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="allRequestsStore.getFilterValue('cost')"
					:items="filterOptions.cost ?? []"
					label="Стоимость"
					@update:model-value="allRequestsStore.setFilterField('cost', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="allRequestsStore.getFilterValue('startDate')"
					:items="filterOptions.startDate ?? []"
					label="Дата начала"
					@update:model-value="allRequestsStore.setFilterField('startDate', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="allRequestsStore.getFilterValue('finishDate')"
					:items="filterOptions.finishDate ?? []"
					label="Дата окончания"
					@update:model-value="allRequestsStore.setFilterField('finishDate', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="allRequestsStore.getFilterValue('createDate')"
					:items="filterOptions.createDate ?? []"
					label="Дата подачи"
					@update:model-value="allRequestsStore.setFilterField('createDate', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="allRequestsStore.getFilterValue('workflowStateName')"
					:items="filterOptions.workflowStateName ?? []"
					label="Статус"
					@update:model-value="allRequestsStore.setFilterField('workflowStateName', $event)"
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
			no-data-text="Нет заявок"
			@update:sort-by="allRequestsStore.setSortBy"
			@click:row="onRequestRowClick"
		>
			<template #[`item.personName`]="{ item }">
				<LongTextCell
					:text="item.personName"
				/>
			</template>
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
			<template #[`item.workflowStateName`]="{ item }">
				<RequestStatusChip
					:workflow-state="item.workflowState"
					:reason="item.reason"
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

	<AllRequestDetailsDialog />
</template>