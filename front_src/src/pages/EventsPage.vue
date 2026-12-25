<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import FilterSelect from '@/components/filter-select/FilterSelect.vue'
import PageHeader from '@/components/page-header/PageHeader.vue'
import PageLayout from '@/components/page-layout/PageLayout.vue'
import PagePagination from '@/components/page-pagination/PagePagination.vue'
import { Routes } from '@/constants/router'
import { useEventsStore } from '@/store/events'

const headers = [
	{ title: 'Название', key: 'name' },
	{ title: 'Провайдер', key: 'provider' },
	{ title: 'Стоимость', key: 'cost' },
	{ title: 'Дата начала', key: 'startDate' },
	{ title: 'Дата окончания', key: 'finishDate' },
	{ title: 'Заявка', key: 'apply', sortable: false },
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
</script>

<template>
	<PageLayout>
		<template #header>
			<PageHeader
				:title="Routes.Evants.title"
				description="Выберите программу, сравните стоимость и сроки и подайте заявку."
			/>
		</template>

		<VRow>
			<VCol
				cols="12"
				md="4"
			>
				<FilterSelect
					:model-value="eventsStore.getFilterValue('name')"
					:items="filterOptions.name ?? []"
					label="Название"
					@update:model-value="eventsStore.setFilterField('name', $event)"
				/>
			</VCol>
			<VCol
				cols="12"
				md="4"
			>
				<FilterSelect
					:model-value="eventsStore.getFilterValue('provider')"
					:items="filterOptions.provider ?? []"
					label="Провайдер"
					@update:model-value="eventsStore.setFilterField('provider', $event)"
				/>
			</VCol>
			<VCol
				cols="12"
				md="4"
			>
				<FilterSelect
					:model-value="eventsStore.getFilterValue('cost')"
					:items="filterOptions.cost ?? []"
					label="Стоимость"
					@update:model-value="eventsStore.setFilterField('cost', $event)"
				/>
			</VCol>
			<VCol
				cols="12"
				md="4"
			>
				<FilterSelect
					:model-value="eventsStore.getFilterValue('startDate')"
					:items="filterOptions.startDate ?? []"
					label="Дата начала"
					@update:model-value="eventsStore.setFilterField('startDate', $event)"
				/>
			</VCol>
			<VCol
				cols="12"
				md="4"
			>
				<FilterSelect
					:model-value="eventsStore.getFilterValue('finishDate')"
					:items="filterOptions.finishDate ?? []"
					label="Дата окончания"
					@update:model-value="eventsStore.setFilterField('finishDate', $event)"
				/>
			</VCol>
		</VRow>

		<VDataTableServer
			:headers="headers"
			:items="items"
			:items-length="total"
			:items-per-page="-1"
			:sort-by="sortBy"
			hide-default-footer
			item-value="id"
			no-data-text="Нет доступных мероприятий"
			@update:sort-by="eventsStore.setSortBy"
		>
			<template #[`item.apply`]>
				<VBtn
					color="primary"
					size="small"
					variant="tonal"
				>
					Подать заявку
				</VBtn>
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
