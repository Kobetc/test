<script setup lang="ts">
withDefaults(defineProps<{
	text: string | null
	lines?: number
}>(), {
	lines: 1,
})
</script>

<template>
	<span
		class="long-text-cell"
		:class="lines === 1 ? 'long-text-cell--single' : 'long-text-cell--multi'"
		:style="lines === 1 ? undefined : { '--long-text-lines': lines }"
	>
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
	overflow: hidden;
	text-overflow: ellipsis;
	width: 100%;
	min-width: 0;
}
.long-text-cell--single {
	display: block;
	white-space: nowrap;
}
.long-text-cell--multi {
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: var(--long-text-lines, 2);
	line-clamp: var(--long-text-lines, 2);
	overflow-wrap: break-word;
	word-break: break-word;
}
</style>
