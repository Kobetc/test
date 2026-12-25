<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { getWebSoftLogoutHref } from '@/constants/auth'
import { useSessionStore } from '@/store/session'

const sessionStore = useSessionStore()
const { user } = storeToRefs(sessionStore)

const title = computed(() => user.value?.fullname || 'Пользователь')

const isOpen = ref(false)
const menuWidth = ref<number>()
const activator = useTemplateRef<HTMLElement>('activator')

function syncMenuWidth(): void {
	const el = activator.value
	if (el instanceof HTMLElement) {
		menuWidth.value = el.offsetWidth
	}
}

async function logout(): Promise<void> {
	isOpen.value = false
	await sessionStore.logout()
	window.location.assign(getWebSoftLogoutHref())
}

watch([isOpen, title], ([open]) => {
	if (open) {
		syncMenuWidth()
	}
})
</script>

<template>
	<VMenu
		v-model="isOpen"
		location="bottom end"
		:width="menuWidth"
	>
		<template #activator="{ props }">
			<span
				ref="activator"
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
		<VList width="100%">
			<VListItem
				title="Выход"
				@click="logout"
			/>
		</VList>
	</VMenu>
</template>
