<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Request } from '@/model/request'

const props = defineProps<{
	modelValue: boolean
	request: Request | null
}>()

const emit = defineEmits<{
	'update:modelValue': [value: boolean]
	confirm: []
}>()

const justification = ref('')

const eventFields = computed(() => [
	{ label: 'Название', value: props.request?.name ?? '' },
	{ label: 'Провайдер', value: props.request?.provider ?? '' },
	{ label: 'Стоимость', value: props.request?.cost ?? '' },
	{ label: 'Дата начала', value: props.request?.startDate ?? '' },
	{ label: 'Дата окончания', value: props.request?.finishDate ?? '' },
])

watch(
	() => props.modelValue,
	(isOpen) => {
		if (isOpen) {
			justification.value = props.request?.justification ?? ''
		}
	},
)

function close(): void {
	emit('update:modelValue', false)
}

function onConfirm(): void {
	emit('confirm')
}
</script>

<template>
	<VDialog
		:model-value="modelValue"
		max-width="640"
		@update:model-value="emit('update:modelValue', $event)"
	>
		<VCard>
			<VCardTitle>Отменить заявку</VCardTitle>
			<VCardText>
				<VList
					class="mb-4 pa-0 bg-transparent"
					density="compact"
				>
					<VListItem
						v-for="field in eventFields"
						:key="field.label"
						class="px-0"
						:subtitle="field.label"
						:title="field.value"
						:ripple="false"
						lines="two"
						tabindex="-1"
					/>
				</VList>
				<VTextarea
					v-model="justification"
					label="Обоснование"
					variant="outlined"
					auto-grow
					rows="3"
					readonly
				/>
			</VCardText>
			<VCardActions>
				<VSpacer />
				<VBtn
					variant="text"
					@click="close"
				>
					Отмена
				</VBtn>
				<VBtn
					color="primary"
					variant="flat"
					@click="onConfirm"
				>
					Отменить заявку
				</VBtn>
			</VCardActions>
		</VCard>
	</VDialog>
</template>
