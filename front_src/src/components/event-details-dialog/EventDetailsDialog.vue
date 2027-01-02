<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import InfoAlertDialog from '@/components/info-alert-dialog/InfoAlertDialog.vue'
import { UserRole } from '@/constants/role'
import { useEventsStore } from '@/store/events'
import { useSessionStore } from '@/store/session'

const eventsStore = useEventsStore()
const { currentRole } = storeToRefs(useSessionStore())
const { isEventDetailsDialogOpen, isEventDetailsLoadErrorOpen, viewedEvent } = storeToRefs(eventsStore)

const eventFields = computed(() => [
	{ label: 'Название', value: viewedEvent.value?.name ?? '' },
	{ label: 'Провайдер', value: viewedEvent.value?.provider ?? '' },
	{ label: 'Стоимость', value: viewedEvent.value?.cost ?? '' },
	{ label: 'Дата начала', value: viewedEvent.value?.startDate ?? '' },
	{ label: 'Дата окончания', value: viewedEvent.value?.finishDate ?? '' },
])

const canShowApply = computed(() => currentRole.value === UserRole.Employee)
const canApply = computed(() => canShowApply.value && viewedEvent.value != null && !viewedEvent.value.existRequestId)

const applyTooltipText = computed(() => {
	if (viewedEvent.value == null) {
		return 'Подать заявку'
	}

	return viewedEvent.value.existRequestId
		? 'Заявка на данное мероприятие уже создана'
		: 'Подать заявку'
})
</script>

<template>
	<InfoAlertDialog
		v-model="isEventDetailsLoadErrorOpen"
		title="Ошибка загрузки мероприятия"
		text="Возможно, мероприятие недоступно."
	/>
	<VDialog
		v-model="isEventDetailsDialogOpen"
		width="80%"
	>
		<VCard>
			<VCardTitle>Мероприятие</VCardTitle>
			<VCardText>
				<VList
					class="pa-0 bg-transparent"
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
			</VCardText>
			<VCardActions>
				<VSpacer />
				<VBtn
					variant="text"
					@click="isEventDetailsDialogOpen = false"
				>
					Отменить
				</VBtn>
				<div v-if="canShowApply">
					<VBtn
						color="primary"
						variant="flat"
						:disabled="!canApply"
						@click="eventsStore.applyFromEventDetails()"
					>
						Подать заявку
					</VBtn>
					<VTooltip
						activator="parent"
						location="top"
						:text="applyTooltipText"
					/>
				</div>
			</VCardActions>
		</VCard>
	</VDialog>
</template>