<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import InfoAlertDialog from '@/components/info-alert-dialog/InfoAlertDialog.vue'
import { RequestWorkflowState } from '@/constants/request'
import { UserRole } from '@/constants/role'
import { useMyRequestsStore } from '@/store/my_requests'
import { useSessionStore } from '@/store/session'

const requestsStore = useMyRequestsStore()
const { currentRole } = storeToRefs(useSessionStore())
const { isRequestDetailsDialogOpen, isRequestDetailsLoadErrorOpen, viewedRequest } = storeToRefs(requestsStore)

const canManage = computed(() => currentRole.value === UserRole.Employee)
const canEdit = computed(() => canManage.value && viewedRequest.value?.workflowState === RequestWorkflowState.Draft)
const canCancel = computed(() => canManage.value && (viewedRequest.value?.workflowState === RequestWorkflowState.Draft || viewedRequest.value?.workflowState === RequestWorkflowState.OnApprove))

const editTooltipText = computed(() =>
	canEdit.value ? 'Редактировать заявку' : 'Редактировать можно только черновик',
)

const cancelRequestTooltipText = computed(() =>
	canCancel.value ? 'Отменить заявку' : 'Отменить можно только черновик или заявку на согласовании',
)

const requestFields = computed(() => [
	{ label: 'Название', value: viewedRequest.value?.name ?? '' },
	{ label: 'Провайдер', value: viewedRequest.value?.provider ?? '' },
	{ label: 'Стоимость', value: viewedRequest.value?.cost ?? '' },
	{ label: 'Дата начала', value: viewedRequest.value?.startDate ?? '' },
	{ label: 'Дата окончания', value: viewedRequest.value?.finishDate ?? '' },
	{ label: 'Дата подачи', value: viewedRequest.value?.createDate ?? '' },
	{ label: 'Статус', value: viewedRequest.value?.workflowStateName ?? '' },
])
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
			<VCardActions>
				<VSpacer />
				<VBtn
					variant="text"
					@click="isRequestDetailsDialogOpen = false"
				>
					Отмена
				</VBtn>
				<div v-if="canManage">
					<VBtn
						color="primary"
						variant="flat"
						:disabled="!canEdit"
						@click="requestsStore.editFromRequestDetails()"
					>
						Редактировать заявку
					</VBtn>
					<VTooltip
						activator="parent"
						location="top"
						:text="editTooltipText"
					/>
				</div>
				<div v-if="canManage">
					<VBtn
						color="primary"
						variant="outlined"
						:disabled="!canCancel"
						@click="requestsStore.cancelFromRequestDetails()"
					>
						Отменить заявку
					</VBtn>
					<VTooltip
						activator="parent"
						location="top"
						:text="cancelRequestTooltipText"
					/>
				</div>
			</VCardActions>
		</VCard>
	</VDialog>
</template>