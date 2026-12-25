<script setup lang="ts">
withDefaults(
	defineProps<{
		page: number
		pageSize: number
		pageCount: number
		pageSizeOptions?: number[]
	}>(),
	{
		pageSizeOptions: () => [5, 10, 25, 50],
	},
)

const emit = defineEmits<{
	changePage: [page: number]
	changePageSize: [pageSize: number]
}>()

function onPageChange(nextPage: number): void {
	emit('changePage', nextPage)
}

function onPageSizeChange(nextPageSize: number | null): void {
	if (nextPageSize == null) {
		return
	}

	emit('changePageSize', nextPageSize)
}
</script>

<template>
	<div class="d-flex flex-wrap align-center justify-space-between ga-4">
		<VPagination
			:model-value="page"
			:length="pageCount"
			:total-visible="7"
			density="comfortable"
			@update:model-value="onPageChange"
		/>
		<VSheet
			class="flex-grow-0 flex-shrink-0"
			width="88"
		>
			<VSelect
				:model-value="pageSize"
				:items="pageSizeOptions"
				aria-label="Записей на странице"
				density="compact"
				hide-details
				variant="outlined"
				@update:model-value="onPageSizeChange"
			/>
		</VSheet>
	</div>
</template>
