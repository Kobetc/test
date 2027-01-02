<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import InfoAlertDialog from '@/components/info-alert-dialog/InfoAlertDialog.vue'
import RequestStatusChip from '@/components/request-status-chip/RequestStatusChip.vue'
import { useAllRequestsStore } from '@/store/all_requests'
import type { DataTableHeader } from 'vuetify'

const workflowLogHeaders: DataTableHeader[] = [
	{ title: 'Дата', key: 'createDate' },
	{ title: 'Кто', key: 'personFullname' },
	{ title: 'Начальный этап ДО', key: 'beginState', sortable: false },
	{ title: 'Финальный этап ДО', key: 'finishState', sortable: false },
]

const allRequestsStore = useAllRequestsStore()
const { isAllRequestDetailsDialogOpen, isAllRequestDetailsLoadErrorOpen, viewedRequest } = storeToRefs(allRequestsStore)

const requestFields = computed(() => [
	{ label: 'Сотрудник', value: viewedRequest.value?.personName ?? '' },
	{ label: 'Должность', value: viewedRequest.value?.position_name ?? '' },
	{ label: 'Название', value: viewedRequest.value?.name ?? '' },
	{ label: 'Провайдер', value: viewedRequest.value?.provider ?? '' },
	{ label: 'Стоимость', value: viewedRequest.value?.cost ?? '' },
	{ label: 'Дата начала', value: viewedRequest.value?.startDate ?? '' },
	{ label: 'Дата окончания', value: viewedRequest.value?.finishDate ?? '' },
	{ label: 'Дата подачи', value: viewedRequest.value?.createDate ?? '' },
	{ label: 'Статус', value: viewedRequest.value?.workflowStateName ?? '' },
])

const workflowLog = computed(() => viewedRequest.value?.workflowLog ?? [])
</script>

<template>
	<InfoAlertDialog
		v-model="isAllRequestDetailsLoadErrorOpen"
		title="Ошибка загрузки заявки"
		text="Возможно, заявка недоступна."
	/>
	<VDialog
		v-model="isAllRequestDetailsDialogOpen"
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
					class="mb-4"
					label="Обоснование"
					variant="outlined"
					auto-grow
					rows="3"
					readonly
				/>
				<div class="text-subtitle-2 mb-2">
					История этапов ДО
				</div>
				<VDataTable
					:headers="workflowLogHeaders"
					:items="workflowLog"
					class="border rounded-lg"
					density="compact"
					hide-default-footer
					:items-per-page="-1"
				>
					<template #[`item.beginState`]="{ item }">
						<RequestStatusChip
							v-if="item.beginState"
							:workflow-state="item.beginState"
						/>
					</template>
					<template #[`item.finishState`]="{ item }">
						<RequestStatusChip
							v-if="item.finishState"
							:workflow-state="item.finishState"
							:reason="viewedRequest?.reason"
						/>
					</template>
					<template #no-data>
						<div class="text-medium-emphasis text-center py-4">
							Нет записей
						</div>
					</template>
				</VDataTable>
			</VCardText>
			<VCardActions>
				<VSpacer />
				<VBtn
					variant="text"
					@click="isAllRequestDetailsDialogOpen = false"
				>
					Закрыть
				</VBtn>
			</VCardActions>
		</VCard>
	</VDialog>
</template>