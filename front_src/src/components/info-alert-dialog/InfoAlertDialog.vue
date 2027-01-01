<script setup lang="ts">
const props = withDefaults(defineProps<{
	modelValue: boolean
	title: string
	text: string
	confirm?: boolean
}>(), {
	confirm: false,
})

const emit = defineEmits<{
	'update:modelValue': [value: boolean]
	confirm: []
}>()

function close(): void {
	emit('update:modelValue', false)
}

function onPrimary(): void {
	if (props.confirm) {
		emit('confirm')
	}

	close()
}
</script>

<template>
	<VDialog
		:model-value="modelValue"
		width="80%"
		@update:model-value="emit('update:modelValue', $event)"
	>
		<VCard>
			<VCardTitle>{{ title }}</VCardTitle>
			<VCardText>{{ text }}</VCardText>
			<VCardActions>
				<VSpacer />
				<VBtn
					v-if="confirm"
					variant="text"
					@click="close"
				>
					Отмена
				</VBtn>
				<VBtn
					color="primary"
					variant="flat"
					@click="onPrimary"
				>
					{{ confirm ? 'Подтвердить' : 'ОК' }}
				</VBtn>
			</VCardActions>
		</VCard>
	</VDialog>
</template>
