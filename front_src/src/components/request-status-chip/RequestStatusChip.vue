<script setup lang="ts">
import { computed } from 'vue'
import { getRequestStatusName, RequestStatusColor } from '@/constants/request'

const props = defineProps<{
	workflowState: string | null
}>()

const label = computed(() => getRequestStatusName(props.workflowState))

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
		{{ label }}
	</VChip>
</template>
