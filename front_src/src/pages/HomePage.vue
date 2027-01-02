<script setup lang="ts">
import { storeToRefs } from 'pinia'
import PageLayout from '@/components/page-layout/PageLayout.vue'
import { UserRole } from '@/constants/role'
import { Routes } from '@/constants/router'
import { useSessionStore } from '@/store/session'

const { currentRole } = storeToRefs(useSessionStore())
</script>

<template>
	<PageLayout class="overflow-y-auto">
		<p class="text-label-large text-uppercase text-medium-emphasis mb-0">Внешнее обучение</p>
		<h1 class="text-headline-large font-weight-medium mb-0">Развивайтесь быстрее, чем меняются задачи</h1>
		<p class="text-body-large text-medium-emphasis mb-0">
			Рынок, инструменты и требования к роли обновляются постоянно. Курс, конференция или
			программа у сильного провайдера дают то, чего нет в ежедневной текучке: системные знания,
			практику на реальных кейсах и взгляд со стороны.
		</p>
		<p class="text-body-large text-medium-emphasis mb-0">
			Обучение — это не пауза в работе, а способ работать увереннее. Новые навыки сокращают
			время на типовые задачи, помогают говорить с бизнесом на одном языке и открывают
			следующие ступени в карьере. Чем раньше закрыт пробел, тем меньше он стоит команде.
		</p>

		<VRow class="flex-grow-0">
			<VCol
				cols="12"
				md="4"
			>
				<VCard
					class="h-100 pa-4"
					rounded="lg"
					variant="outlined"
				>
					<div class="text-title-medium font-weight-medium mb-2">Навыки под роль</div>
					<div class="text-body-medium text-medium-emphasis">
						Точечные программы закрывают конкретный дефицит: аналитика, управление,
						технологии, переговоры. Не общий курс «для всех», а то, что нужно именно сейчас.
					</div>
				</VCard>
			</VCol>
			<VCol
				cols="12"
				md="4"
			>
				<VCard
					class="h-100 pa-4"
					rounded="lg"
					variant="outlined"
				>
					<div class="text-title-medium font-weight-medium mb-2">Практика, а не конспект</div>
					<div class="text-body-medium text-medium-emphasis">
						Хорошее обучение сразу переносится в задачи подразделения: новые подходы,
						инструменты и решения, которые можно применить на следующей неделе.
					</div>
				</VCard>
			</VCol>
			<VCol
				cols="12"
				md="4"
			>
				<VCard
					class="h-100 pa-4"
					rounded="lg"
					variant="outlined"
				>
					<div class="text-title-medium font-weight-medium mb-2">Прозрачный путь заявки</div>
					<div class="text-body-medium text-medium-emphasis">
						Вы выбираете программу, указываете стоимость и сроки. Руководитель видит заявку,
						принимает решение, а статус всегда можно проверить во вкладке «Мои заявки».
					</div>
				</VCard>
			</VCol>
		</VRow>

		<VSheet
			v-if="currentRole === UserRole.Employee"
			class="d-flex flex-wrap align-center justify-space-between ga-5 pa-6"
			rounded="xl"
			variant="outlined"
		>
			<div>
				<h2 class="text-headline-small font-weight-medium mb-2">Готовы выбрать программу?</h2>
				<p class="text-body-large text-medium-emphasis mb-0">
					Перейдите к списку обучений, сравните варианты и подайте заявку за пару минут.
				</p>
			</div>
			<VBtn
				:to="Routes.Events.path"
				color="primary"
				size="large"
				variant="tonal"
			>
				Подать заявку
			</VBtn>
		</VSheet>
	</PageLayout>
</template>
