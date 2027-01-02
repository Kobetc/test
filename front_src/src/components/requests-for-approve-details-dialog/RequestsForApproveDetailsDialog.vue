<script setup lang="ts" generic="T extends TableAction & { from: string }">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import InfoAlertDialog from '@/components/info-alert-dialog/InfoAlertDialog.vue'
import { useRequestsForApproveStore } from '@/store/requests_for_approve'
import type { TableAction } from '@/model/table-action'
import type { RequestForApprove } from '@/model/request'

const props = defineProps<{
	actions: readonly T[]
}>()

const emit = defineEmits<{
	action: [request: RequestForApprove, action: T]
}>()

const requestsStore = useRequestsForApproveStore()
const { isRequestDetailsDialogOpen, isRequestDetailsLoadErrorOpen, viewedRequest } = storeToRefs(requestsStore)

const requestFields = computed(() => [
	{ label: 'Название', value: viewedRequest.value?.name ?? '' },
	{ label: 'Провайдер', value: viewedRequest.value?.provider ?? '' },
	{ label: 'Стоимость', value: viewedRequest.value?.cost ?? '' },
	{ label: 'Дата начала', value: viewedRequest.value?.startDate ?? '' },
	{ label: 'Дата окончания', value: viewedRequest.value?.finishDate ?? '' },
	{ label: 'Дата подачи', value: viewedRequest.value?.createDate ?? '' },
	{ label: 'Статус', value: viewedRequest.value?.workflowStateName ?? '' },
])

function isActionEnabled(action: T): boolean {
	if (viewedRequest.value == null) {
		return false
	}

	return viewedRequest.value.workflowState === action.from
}

function onActionClick(action: T): void {
	if (viewedRequest.value == null || !isActionEnabled(action)) {
		return
	}

	emit('action', viewedRequest.value, action)
}
</script>

<template>
	<InfoAlertDialog
		v-model="isRequestDetailsLoadErrorOpen"
		title="Ошибка загрузки заявки"
		text="Возможно, заявка недоступна."
	/>
	<VDialog
		v-model="isRequestDetailsDialogOpen"
		width="80%"
	>
		<VCard>
			<VCardTitle>Заявка</VCardTitle>
			<VCardText>
				<VList
					class="mb-4 pa-0 bg-transparent"
					density="compact"
				>
					<VListItem
						v-for="field in requestFields"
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
					:model-value="viewedRequest?.justification ?? ''"
					label="Обоснование"
					variant="outlined"
					auto-grow
					rows="3"
					readonly
				/>
			</VCardText>
			<VCardActions class="flex-wrap">
				<VSpacer />
				<VBtn
					variant="text"
					@click="isRequestDetailsDialogOpen = false"
				>
					Отмена
				</VBtn>
				<div
					v-for="(action, index) in props.actions"
					:key="action.key"
				>
					<VBtn
						color="primary"
						:disabled="!isActionEnabled(action)"
						:variant="index === 0 ? 'flat' : 'outlined'"
						@click="onActionClick(action)"
					>
						{{ action.title }}
					</VBtn>
					<VTooltip
						activator="parent"
						location="top"
						:text="isActionEnabled(action) ? action.title : action.disabledTitle"
					/>
				</div>
			</VCardActions>
		</VCard>
	</VDialog>
</template>
