<script setup lang="ts" generic="T extends TableAction">
import type { TableAction } from '@/model/table-action'

const props = defineProps<{
	actions: readonly T[]
	isEnabled: (action: T) => boolean
}>()

const emit = defineEmits<{
	click: [action: T]
}>()

function tooltipText(action: T): string {
	return props.isEnabled(action) ? action.title : action.disabledTitle
}
</script>

<template>
	<div
		class="d-flex justify-center ga-2"
		@click.stop
	>
		<div
			v-for="action in actions"
			:key="action.key"
		>
			<VBtn
				:aria-label="action.title"
				color="primary"
				:disabled="!isEnabled(action)"
				icon
				rounded="lg"
				size="small"
				variant="outlined"
				@click="emit('click', action)"
			>
				<VIcon :icon="action.icon" size="x-small" />
			</VBtn>
			<VTooltip
				activator="parent"
				location="top"
				:text="tooltipText(action)"
			/>
		</div>
	</div>
</template>
