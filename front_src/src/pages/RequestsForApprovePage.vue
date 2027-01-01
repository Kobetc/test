<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import FilterSelect from '@/components/filter-select/FilterSelect.vue'
import InfoAlertDialog from '@/components/info-alert-dialog/InfoAlertDialog.vue'
import LongTextCell from '@/components/long-text-cell/LongTextCell.vue'
import PageHeader from '@/components/page-header/PageHeader.vue'
import PageLayout from '@/components/page-layout/PageLayout.vue'
import PagePagination from '@/components/page-pagination/PagePagination.vue'
import RequestStatusChip from '@/components/request-status-chip/RequestStatusChip.vue'
import RequestsForApproveDetailsDialog from '@/components/requests-for-approve-details-dialog/RequestsForApproveDetailsDialog.vue'
import TableActionButtons from '@/components/table-action-buttons/TableActionButtons.vue'
import { RequestStatus } from '@/constants/request'
import { RequestsForApproveRouteQuery, Routes } from '@/constants/router'
import { getRouteQueryParam } from '@/lib/route-query'
import { useRequestsForApproveStore } from '@/store/requests_for_approve'
import type { Request } from '@/model/request'
import type { DataTableHeader } from 'vuetify'

const requestActions = [
	{ key: 'approve_boss', title: 'Согласовать руководителем', disabledTitle: 'Доступно на этапе «На согласовании»', icon: 'thumb_up', from: RequestStatus.OnApprove, workflowState: RequestStatus.ApprovedBoss },
	{ key: 'reject_boss', title: 'Отклонить руководителем', disabledTitle: 'Доступно на этапе «На согласовании»', icon: 'thumb_down', from: RequestStatus.OnApprove, workflowState: RequestStatus.Rejected },
	{ key: 'approve_edu', title: 'Согласовать отделом обучения', disabledTitle: 'Доступно на этапе «Согласовано Руководителем»', icon: 'done_all', from: RequestStatus.ApprovedBoss, workflowState: RequestStatus.ApprovedEdu },
	{ key: 'reject_edu', title: 'Отклонить отделом обучения', disabledTitle: 'Доступно на этапе «Согласовано Руководителем»', icon: 'close', from: RequestStatus.ApprovedBoss, workflowState: RequestStatus.Rejected },
	{ key: 'pay', title: 'Оплатить обучение', disabledTitle: 'Доступно на этапе «Согласовано Отделом Обучения»', icon: 'payments', from: RequestStatus.ApprovedEdu, workflowState: RequestStatus.Paid },
	{ key: 'start_training', title: 'Начать обучение', disabledTitle: 'Доступно на этапе «Оплачено»', icon: 'school', from: RequestStatus.Paid, workflowState: RequestStatus.InTraining },
	{ key: 'complete_training', title: 'Отметить обучение пройденным', disabledTitle: 'Доступно на этапе «На обучении»', icon: 'verified', from: RequestStatus.InTraining, workflowState: RequestStatus.TrainingDone },
] as const

const headers: DataTableHeader[] = [
	{ title: 'Название', key: 'name', minWidth: 150, fixed: true },
	{ title: 'Провайдер', key: 'provider', minWidth: 150 },
	{ title: 'Стоимость', key: 'cost', minWidth: 150 },
	{ title: 'Дата начала', key: 'startDate', minWidth: 150 },
	{ title: 'Дата окончания', key: 'finishDate', minWidth: 150 },
	{ title: 'Дата подачи', key: 'createDate', minWidth: 150 },
	{ title: 'Статус', key: 'workflowStateName', minWidth: 150 },
	{ title: '', key: 'actions', sortable: false, minWidth: 280, align: 'center', fixed: 'end' },
]

function isActionEnabled(request: Request, action: (typeof requestActions)[number]): boolean {
	return request.workflowState === action.from
}

const route = useRoute()
const requestsStore = useRequestsForApproveStore()
const {
	items,
	page,
	pageSize,
	pageCount,
	total,
	sortBy,
	filterOptions,
} = storeToRefs(requestsStore)

const pendingRequest = ref<Request | null>(null)
const pendingWorkflowState = ref('')
const pendingActionTitle = ref('')
const isConfirmDialogOpen = ref(false)

function openRequestDetailsFromQuery(): void {
	const requestId = getRouteQueryParam(route.query, RequestsForApproveRouteQuery.RequestId)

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
	() => route.query[RequestsForApproveRouteQuery.RequestId],
	() => {
		if (route.name === Routes.RequestsForApprove.name) {
			openRequestDetailsFromQuery()
		}
	},
)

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

function openActionConfirm(request: Request, action: (typeof requestActions)[number]): void {
	if (!isActionEnabled(request, action)) {
		return
	}

	pendingRequest.value = request
	pendingWorkflowState.value = action.workflowState
	pendingActionTitle.value = action.title
	isConfirmDialogOpen.value = true
}

function onConfirmAction(): void {
	const request = pendingRequest.value
	const workflowState = pendingWorkflowState.value

	pendingRequest.value = null
	pendingWorkflowState.value = ''
	pendingActionTitle.value = ''

	if (request == null || workflowState === '') {
		return
	}

	void requestsStore.updateRequest(request, workflowState)
}
</script>

<template>
	<PageLayout class="overflow-y-auto">
		<template #header>
			<PageHeader
				:title="Routes.RequestsForApprove.title"
				description="Согласуйте заявки или отметьте этапы обучения."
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
				<LongTextCell :text="item.name" />
			</template>
			<template #[`item.provider`]="{ item }">
				<LongTextCell :text="item.provider" />
			</template>
			<template #[`item.workflowStateName`]="{ item }">
				<RequestStatusChip :workflow-state="item.workflowState" />
			</template>
			<template #[`item.actions`]="{ item }">
				<TableActionButtons
					:actions="requestActions"
					:is-enabled="(action) => isActionEnabled(item, action)"
					@click="openActionConfirm(item, $event)"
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

	<RequestsForApproveDetailsDialog
		:actions="requestActions"
		@action="openActionConfirm"
	/>
	<InfoAlertDialog
		v-model="isConfirmDialogOpen"
		:title="pendingActionTitle"
		text="Выполнить действие?"
		confirm
		@confirm="onConfirmAction"
	/>
</template>
