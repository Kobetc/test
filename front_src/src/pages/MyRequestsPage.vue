<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import FilterSelect from '@/components/filter-select/FilterSelect.vue'
import LongTextCell from '@/components/long-text-cell/LongTextCell.vue'
import PageHeader from '@/components/page-header/PageHeader.vue'
import PageLayout from '@/components/page-layout/PageLayout.vue'
import PagePagination from '@/components/page-pagination/PagePagination.vue'
import RequestCancelDialog from '@/components/my-request-cancel-dialog/RequestCancelDialog.vue'
import RequestDetailsDialog from '@/components/my-request-details-dialog/MyRequestDetailsDialog.vue'
import RequestEditDialog from '@/components/my-request-edit-dialog/RequestEditDialog.vue'
import RequestStatusChip from '@/components/request-status-chip/RequestStatusChip.vue'
import TableActionButtons from '@/components/table-action-buttons/TableActionButtons.vue'
import { RequestWorkflowState } from '@/constants/request'
import { UserRole } from '@/constants/role'
import { MyRequestsRouteQuery, Routes } from '@/constants/router'
import { getRouteQueryParam } from '@/lib/route-query'
import { useMyRequestsStore } from '@/store/my_requests'
import { useSessionStore } from '@/store/session'
import type { Request } from '@/model/request'
import type { DataTableHeader } from 'vuetify'

const requestActions = [
	{ key: 'edit', title: 'Редактировать', disabledTitle: 'Редактировать можно только черновик', icon: 'edit' },
	{ key: 'cancel', title: 'Отменить', disabledTitle: 'Отменить можно только черновик или заявку на согласовании', icon: 'cancel' },
] as const

function isActionEnabled(request: Request, action: (typeof requestActions)[number]): boolean {
	if (action.key === 'edit') {
		return request.workflowState === RequestWorkflowState.Draft
	}

	return request.workflowState === RequestWorkflowState.Draft || request.workflowState === RequestWorkflowState.OnApprove
}

const route = useRoute()
const requestsStore = useMyRequestsStore()
const { currentRole } = storeToRefs(useSessionStore())

const canManage = computed(() => currentRole.value === UserRole.Employee)

const headers = computed<DataTableHeader[]>(() => {
	const columns: DataTableHeader[] = [
		{ title: 'Название', key: 'name', minWidth: 180, fixed: true },
		{ title: 'Провайдер', key: 'provider', minWidth: 180 },
		{ title: 'Стоимость', key: 'cost', minWidth: 150 },
		{ title: 'Дата начала', key: 'startDate', minWidth: 150 },
		{ title: 'Дата окончания', key: 'finishDate', minWidth: 150 },
		{ title: 'Дата подачи', key: 'createDate', minWidth: 150 },
		{ title: 'Статус', key: 'workflowStateName', minWidth: 150 },
	]

	if (canManage.value) {
		columns.push({ title: '', key: 'actions', sortable: false, minWidth: 150, align: 'center', fixed: 'end' })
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
	selectedRequest,
	isRequestEditDialogOpen,
	isRequestCancelDialogOpen,
} = storeToRefs(requestsStore)

function openRequestDetailsFromQuery(): void {
	const requestId = getRouteQueryParam(route.query, MyRequestsRouteQuery.RequestId)

	if (requestId == null) {
		return
	}

	void requestsStore.openRequestDetailsById(requestId)
}

onMounted(() => {
	void requestsStore.loadRequests()
	void requestsStore.loadFilterOptions()
	openRequestDetailsFromQuery()
})

watch(
	() => route.query[MyRequestsRouteQuery.RequestId],
	() => {
		if (route.name === Routes.MyRequests.name) {
			openRequestDetailsFromQuery()
		}
	},
)

watch(currentRole, () => {
	if (route.name !== Routes.MyRequests.name) {
		return
	}

	void requestsStore.loadRequests()
	void requestsStore.loadFilterOptions()
	openRequestDetailsFromQuery()
})

function onRequestRowClick(_event: Event, row: { item: Request }): void {
	void requestsStore.openRequestDetailsDialog(row.item)
}

function onChangePage(nextPage: number): void {
	void requestsStore.setPage(nextPage)
}

function onChangePageSize(nextPageSize: number): void {
	void requestsStore.setPageSize(nextPageSize)
}

function onExportExcel(): void {
	void requestsStore.exportExcel()
}

function onSaveEditedDraft(justification: string): void {
	void requestsStore.saveEditedDraft(justification)
}

function onSubmitEditedRequest(justification: string): void {
	void requestsStore.submitEditedRequest(justification)
}

function onConfirmCancelRequest(): void {
	void requestsStore.confirmCancelRequest()
}

function onRequestActionClick(request: Request, action: (typeof requestActions)[number]): void {
	if (!isActionEnabled(request, action)) {
		return
	}

	if (action.key === 'edit') {
		requestsStore.openRequestEditDialog(request)
		return
	}

	requestsStore.openRequestCancelDialog(request)
}

</script>

<template>
	<PageLayout class="overflow-y-auto">
		<template #header>
			<PageHeader
				:title="Routes.MyRequests.title"
				description="Проверьте статус заявок, отредактируйте черновик или отмените заявку."
				:export-handler="onExportExcel"
			/>
		</template>

		<VRow class="flex-grow-0">
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="requestsStore.getFilterValue('name')"
					:items="filterOptions.name ?? []"
					label="Название"
					@update:model-value="requestsStore.setFilterField('name', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="requestsStore.getFilterValue('provider')"
					:items="filterOptions.provider ?? []"
					label="Провайдер"
					@update:model-value="requestsStore.setFilterField('provider', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="requestsStore.getFilterValue('cost')"
					:items="filterOptions.cost ?? []"
					label="Стоимость"
					@update:model-value="requestsStore.setFilterField('cost', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="requestsStore.getFilterValue('startDate')"
					:items="filterOptions.startDate ?? []"
					label="Дата начала"
					@update:model-value="requestsStore.setFilterField('startDate', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="requestsStore.getFilterValue('finishDate')"
					:items="filterOptions.finishDate ?? []"
					label="Дата окончания"
					@update:model-value="requestsStore.setFilterField('finishDate', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="requestsStore.getFilterValue('createDate')"
					:items="filterOptions.createDate ?? []"
					label="Дата подачи"
					@update:model-value="requestsStore.setFilterField('createDate', $event)"
				/>
			</VCol>
			<VCol cols="12" md="4">
				<FilterSelect
					:model-value="requestsStore.getFilterValue('workflowStateName')"
					:items="filterOptions.workflowStateName ?? []"
					label="Статус"
					@update:model-value="requestsStore.setFilterField('workflowStateName', $event)"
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
			@update:sort-by="requestsStore.setSortBy"
			@click:row="onRequestRowClick"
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
			<template #[`item.workflowStateName`]="{ item }">
				<RequestStatusChip
					:workflow-state="item.workflowState"
					:reason="item.reason"
				/>
			</template>
			<template #[`item.actions`]="{ item }">
				<TableActionButtons
					:actions="requestActions"
					:is-enabled="(action) => isActionEnabled(item, action)"
					@click="onRequestActionClick(item, $event)"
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

	<RequestDetailsDialog />
	<RequestEditDialog
		v-model="isRequestEditDialogOpen"
		:request="selectedRequest"
		@save-draft="onSaveEditedDraft"
		@submit="onSubmitEditedRequest"
	/>
	<RequestCancelDialog
		v-model="isRequestCancelDialogOpen"
		:request="selectedRequest"
		@confirm="onConfirmCancelRequest"
	/>
</template>
