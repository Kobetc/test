<script setup lang="ts">
defineProps<{
	title: string
	description?: string
	exportHandler?: () => void
}>()
</script>

<template>
	<header>
		<div class="d-flex align-center justify-space-between ga-4">
			<h1 class="text-headline-large font-weight-medium mt-0 mb-0">{{ title }}</h1>
			<VBtn
				v-if="exportHandler"
				color="primary"
				variant="outlined"
				@click="exportHandler"
			>
				Выгрузка в excel
			</VBtn>
		</div>
		<p
			v-if="description"
			class="text-body-large text-medium-emphasis mb-0 mt-2"
		>
			{{ description }}
		</p>
	</header>
</template>
