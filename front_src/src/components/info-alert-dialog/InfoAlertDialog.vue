<script setup lang="ts">
defineProps<{
	modelValue: boolean
	title: string
	text: string
}>()

const emit = defineEmits<{
	'update:modelValue': [value: boolean]
}>()
</script>

<template>
	<VDialog
		:model-value="modelValue"
		max-width="480"
		@update:model-value="emit('update:modelValue', $event)"
	>
		<VCard>
			<VCardTitle>{{ title }}</VCardTitle>
			<VCardText>{{ text }}</VCardText>
			<VCardActions>
				<VSpacer />
				<VBtn
					color="primary"
					variant="flat"
					@click="emit('update:modelValue', false)"
				>
					ОК
				</VBtn>
			</VCardActions>
		</VCard>
	</VDialog>
</template>