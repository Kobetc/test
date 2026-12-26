<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { getWebSoftLogoutHref } from '@/constants/auth'
import { useSessionStore } from '@/store/session'
import type { UserRole } from '@/model/role'
import { roleTitles } from '@/constants/role'

const sessionStore = useSessionStore()
const { user, roles, currentRole } = storeToRefs(sessionStore)

const title = computed(() => user.value?.fullname || 'Пользователь')
const roleItems = computed(() => roles.value.map((role) => ({
	title: roleTitles[role],
	value: role,
})))

const isOpen = ref(false)
const isLogoutConfirmOpen = ref(false)
const menuWidth = ref<number>()

function onRoleChange(nextRole: UserRole | null): void {
	if (nextRole == null) {
		return
	}

	sessionStore.setCurrentRole(nextRole)
}

function openLogoutConfirm(): void {
	isOpen.value = false
	isLogoutConfirmOpen.value = true
}

function closeLogoutConfirm(): void {
	isLogoutConfirmOpen.value = false
}

async function confirmLogout(): Promise<void> {
	isLogoutConfirmOpen.value = false
	await sessionStore.logout()
	window.location.assign(getWebSoftLogoutHref())
}
</script>

<template>
	<VMenu
		v-model="isOpen"
		location="bottom end"
		:close-on-content-click="false"
		:width="menuWidth"
		min-width="240"
	>
		<template #activator="{ props }">
			<span
				class="d-inline-flex"
			>
				<VBtn
					v-bind="props"
					class="text-none"
					variant="text"
				>
					{{ title }}
				</VBtn>
			</span>
		</template>
		<div class="d-flex flex-column ga-3 pa-3 bg-surface">
			<VSelect
				:model-value="currentRole"
				:items="roleItems"
				item-title="title"
				item-value="value"
				label=""
				density="compact"
				hide-details
				variant="outlined"
				@update:model-value="onRoleChange"
			/>
			<VBtn
				block
				variant="outlined"
				@click="openLogoutConfirm"
			>
				Выход
			</VBtn>
		</div>
	</VMenu>

	<VDialog
		v-model="isLogoutConfirmOpen"
		max-width="400"
	>
		<VCard>
			<VCardTitle>Выход</VCardTitle>
			<VCardText>Выйти из приложения?</VCardText>
			<VCardActions>
				<VSpacer />
				<VBtn
					variant="text"
					@click="closeLogoutConfirm"
				>
					Отмена
				</VBtn>
				<VBtn
					color="primary"
					@click="confirmLogout"
				>
					Выйти
				</VBtn>
			</VCardActions>
		</VCard>
	</VDialog>
</template>
