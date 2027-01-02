<script setup lang="ts">
import { computed } from 'vue'
import { getRequestStatusName, RequestStatus, RequestStatusColor } from '@/constants/request'

const props = defineProps<{
	workflowState: string | null
	reason?: string | null
}>()

const label = computed(() => getRequestStatusName(props.workflowState))

const tooltipText = computed(() => {
	if (props.workflowState !== RequestStatus.Rejected) {
		return ''
	}

	return (props.reason ?? '').trim()
})

const color = computed(() => {
	const workflowState = props.workflowState ?? ''

	if (workflowState in RequestStatusColor) {
		return RequestStatusColor[workflowState as keyof typeof RequestStatusColor]
	}

	return 'default'
})
</script>

<template>
	<span>
		<VChip
			:color="color"
			size="small"
			variant="tonal"
		>
			{{ label }}
		</VChip>
		<VTooltip
			activator="parent"
			location="top"
			max-width="400"
			:disabled="tooltipText === ''"
			:text="tooltipText"
		/>
	</span>
</template>
