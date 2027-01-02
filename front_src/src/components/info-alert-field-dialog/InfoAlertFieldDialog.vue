<script setup lang="ts">
import { computed } from 'vue'
import InfoAlertDialog from '@/components/info-alert-dialog/InfoAlertDialog.vue'

const props = withDefaults(defineProps<{
	modelValue: boolean
	title: string
	text: string
	confirm?: boolean
	showField?: boolean
	fieldLabel?: string
	field: string
}>(), {
	confirm: false,
	showField: false,
	fieldLabel: '',
})

const emit = defineEmits<{
	'update:modelValue': [value: boolean]
	'update:field': [value: string]
	confirm: []
}>()

const isFieldMissing = computed(() => props.showField && props.field.trim() === '')
</script>

<template>
	<InfoAlertDialog
		:model-value="modelValue"
		:title="title"
		:text="text"
		:confirm="confirm"
		:confirm-disabled="isFieldMissing"
		@update:model-value="emit('update:modelValue', $event)"
		@confirm="emit('confirm')"
	>
		<VTextarea
			v-if="showField"
			:model-value="field"
			:label="fieldLabel"
			variant="outlined"
			auto-grow
			rows="3"
			@update:model-value="emit('update:field', $event)"
		/>
	</InfoAlertDialog>
</template>
