<script setup lang="ts">
import { computed } from 'vue'
import { RequestStatusColor } from '@/constants/request'

const props = defineProps<{
	workflowState: string | null
	text: string | null
}>()

const color = computed(() => {
	const workflowState = props.workflowState ?? ''

	if (workflowState in RequestStatusColor) {
		return RequestStatusColor[workflowState as keyof typeof RequestStatusColor]
	}

	return 'default'
})
</script>

<template>
	<VChip
		:color="color"
		size="small"
		variant="tonal"
	>
		{{ text }}
	</VChip>
</template>
