<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import FilterSelect from '@/components/filter-select/FilterSelect.vue'
import LongTextCell from '@/components/long-text-cell/LongTextCell.vue'
import PageHeader from '@/components/page-header/PageHeader.vue'
import PageLayout from '@/components/page-layout/PageLayout.vue'
import PagePagination from '@/components/page-pagination/PagePagination.vue'
import { AllRequestsRouteQuery, EventsRouteQuery, Routes } from '@/constants/router'
import { useBudgetsStore } from '@/store/budgets'
import type { BudgetTransfer } from '@/model/budget'
import type { DataTableHeader } from 'vuetify'

const headers: DataTableHeader[] = [
	{ title: 'Дата', key: 'createDate', minWidth: 130, fixed: true },
	{ title: 'Операция', key: 'operation', minWidth: 130 },
	{ title: 'Сумма', key: 'sum', minWidth: 120 },
	{ title: 'id заявки', key: 'requestId', minWidth: 200 },
	{ title: 'Мероприятие', key: 'eventName', minWidth: 200 },
	{ title: 'Сотрудник согласовавший или отклонивший заявку', key: 'personFullname', minWidth: 260 },
]

const router = useRouter()
const budgetsStore = useBudgetsStore()
const { items, page, pageSize, pageCount, total, sortBy, filterOptions } = storeToRefs(budgetsStore)

onMounted(() => {
	void budgetsStore.loadTransfers()
	void budgetsStore.loadFilterOptions()
})

function requestLabel(item: BudgetTransfer): string {
	const requestId = item.requestId ?? ''
	const requestCreateDate = item.requestCreateDate ?? ''

	if (requestId === '') {
		return ''
	}

	if (requestCreateDate === '') {
		return requestId
	}

	return `${requestId} от ${requestCreateDate}`
}

function requestHref(item: BudgetTransfer): string {
	const requestId = item.requestId ?? ''

	if (requestId === '') {
		return '#'
	}

	return router.resolve({
		name: Routes.AllRequests.name,
		query: { [AllRequestsRouteQuery.RequestId]: requestId },
	}).href
}

function eventHref(item: BudgetTransfer): string {
	const eventId = item.eventId ?? ''

	if (eventId === '') {
		return '#'
	}

	return router.resolve({
		name: Routes.Events.name,
		query: { [EventsRouteQuery.EventId]: eventId },
	}).href
}

function onChangePage(nextPage: number): void {
	void budgetsStore.setPage(nextPage)
}

function onChangePageSize(nextPageSize: number): void {
	void budgetsStore.setPageSize(nextPageSize)
}

function onExportExcel(): void {
	void budgetsStore.exportExcel()
}
</script>

<template>
	<PageLayout class="overflow-y-auto">
		<template #header>
			<PageHeader
				:title="Routes.Budget.title"
				description="Операции бюджета подразделения за текущий год."
				:export-handler="onExportExcel"
			/>
		</template>

		<VRow class="flex-grow-0">
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="budgetsStore.getFilterValue('createDate')"
					:items="filterOptions.createDate ?? []"
					label="Дата"
					@update:model-value="budgetsStore.setFilterField('createDate', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="budgetsStore.getFilterValue('operation')"
					:items="filterOptions.operation ?? []"
					label="Операция"
					@update:model-value="budgetsStore.setFilterField('operation', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="budgetsStore.getFilterValue('sum')"
					:items="filterOptions.sum ?? []"
					label="Сумма"
					@update:model-value="budgetsStore.setFilterField('sum', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="budgetsStore.getFilterValue('requestId')"
					:items="filterOptions.requestId ?? []"
					label="id заявки"
					@update:model-value="budgetsStore.setFilterField('requestId', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="budgetsStore.getFilterValue('requestCreateDate')"
					:items="filterOptions.requestCreateDate ?? []"
					label="Дата заявки"
					@update:model-value="budgetsStore.setFilterField('requestCreateDate', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="budgetsStore.getFilterValue('eventName')"
					:items="filterOptions.eventName ?? []"
					label="Мероприятие"
					@update:model-value="budgetsStore.setFilterField('eventName', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="budgetsStore.getFilterValue('personFullname')"
					:items="filterOptions.personFullname ?? []"
					label="Сотрудник согласовавший или отклонивший заявку"
					@update:model-value="budgetsStore.setFilterField('personFullname', $event)"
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
			no-data-text="Нет операций бюджета"
			@update:sort-by="budgetsStore.setSortBy"
		>
			<template #[`item.requestId`]="{ item }">
				<a
					v-if="item.requestId"
					class="text-primary text-decoration-underline"
					:href="requestHref(item)"
					target="_blank"
					rel="noopener noreferrer"
					@click.stop
				>
					{{ requestLabel(item) }}
				</a>
			</template>
			<template #[`item.eventName`]="{ item }">
				<a
					v-if="item.eventId"
					class="text-primary text-decoration-underline"
					:href="eventHref(item)"
					target="_blank"
					rel="noopener noreferrer"
					@click.stop
				>
					<LongTextCell
						:text="item.eventName"
					/>
				</a>
				<LongTextCell
					v-else
					:text="item.eventName"
				/>
			</template>
			<template #[`item.personFullname`]="{ item }">
				<LongTextCell
					:text="item.personFullname"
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
</template>
