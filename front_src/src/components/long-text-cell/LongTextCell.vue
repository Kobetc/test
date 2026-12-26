<script setup lang="ts">
defineProps<{
	text: string | null
}>()
</script>

<template>
	<span class="long-text-cell">
		{{ text }}
		<VTooltip
			v-if="text"
			activator="parent"
			location="top"
			max-width="400"
			:text="text"
		/>
	</span>
</template>

<style scoped>
.long-text-cell {
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	line-clamp: 2;
	overflow: hidden;
	width: 100%;
	overflow-wrap: break-word;
	word-break: break-word;
}
</style>
