<script setup lang="ts">
defineProps<{
	title: string
	description?: string
}>()
</script>

<template>
	<header>
		<h1 class="text-headline-large font-weight-medium mb-0">{{ title }}</h1>
		<p
			v-if="description"
			class="text-body-large text-medium-emphasis mb-0 mt-2"
		>
			{{ description }}
		</p>
	</header>
</template>
