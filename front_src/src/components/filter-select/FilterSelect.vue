<script setup lang="ts">
defineProps<{
	label: string
	items: string[]
	modelValue: string[]
}>()

const emit = defineEmits<{
	'update:modelValue': [value: string[]]
}>()

function onUpdate(value: string[] | null): void {
	emit('update:modelValue', value ?? [])
}
</script>

<template>
	<VSelect
		:model-value="modelValue"
		:items="items"
		:label="label"
		multiple
		clearable
		density="compact"
		hide-details
		variant="outlined"
		@update:model-value="onUpdate"
	>
		<template #selection="{ index }">
			<span v-if="index === 0">{{ modelValue.length }} выбрано</span>
		</template>
	</VSelect>
</template>
