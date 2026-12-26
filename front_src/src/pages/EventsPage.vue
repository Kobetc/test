<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import FilterSelect from '@/components/filter-select/FilterSelect.vue'
import LongTextCell from '@/components/long-text-cell/LongTextCell.vue'
import PageHeader from '@/components/page-header/PageHeader.vue'
import PageLayout from '@/components/page-layout/PageLayout.vue'
import PagePagination from '@/components/page-pagination/PagePagination.vue'
import { Routes } from '@/constants/router'
import { useEventsStore } from '@/store/events'
import type { DataTableHeader } from 'vuetify'

const headers: DataTableHeader[] = [
	{ title: 'Название', key: 'name', minWidth: 150, fixed: true },
	{ title: 'Провайдер', key: 'provider', minWidth: 150 },
	{ title: 'Стоимость', key: 'cost', minWidth: 150 },
	{ title: 'Дата начала', key: 'startDate', minWidth: 150 },
	{ title: 'Дата окончания', key: 'finishDate', minWidth: 150 },
	{ title: '', key: 'apply', sortable: false, minWidth: 150, align: 'center', fixed: 'end' },
]

const eventsStore = useEventsStore()
const { items, page, pageSize, pageCount, total, sortBy, filterOptions } = storeToRefs(eventsStore)

onMounted(() => {
	void eventsStore.loadEvents()
	void eventsStore.loadFilterOptions()
})

function onChangePage(nextPage: number): void {
	void eventsStore.setPage(nextPage)
}

function onChangePageSize(nextPageSize: number): void {
	void eventsStore.setPageSize(nextPageSize)
}

function onExportExcel(): void {
	void eventsStore.exportExcel()
}
</script>

<template>
	<PageLayout class="overflow-y-auto">
		<template #header>
			<PageHeader
				:title="Routes.Evants.title"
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
		>
			<template #[`item.name`]="{ item }">
				<LongTextCell :text="item.name" />
			</template>
			<template #[`item.provider`]="{ item }">
				<LongTextCell :text="item.provider" />
			</template>
			<template #[`item.apply`]>
				<div class="d-flex justify-center">
					<VBtn
						aria-label="Подать заявку"
						color="primary"
						icon
						rounded="lg"
						size="small"
						variant="outlined"
					>
						<VIcon icon="send" size="x-small" />
						<VTooltip
							activator="parent"
							location="top"
							text="Подать заявку"
						/>
					</VBtn>
				</div>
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
