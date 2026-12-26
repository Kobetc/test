<script setup lang="ts">
import {  onMounted } from 'vue'
import AppNav from '@/components/app-nav/AppNav.vue'
import LoadingOverlay from '@/components/loading-overlay/LoadingOverlay.vue'
import NotifyHost from '@/components/notify-host/NotifyHost.vue'
import ThemeToggle from '@/components/theme-toggle/ThemeToggle.vue'
import UserMenu from '@/components/user-menu/UserMenu.vue'
import { useSessionStore } from '@/store/session'
import { useThemeStore } from '@/store/theme'

const sessionStore = useSessionStore()
const themeStore = useThemeStore()

onMounted(() => {
	themeStore.init()
	void sessionStore.loadCurrentUser()
})
</script>

<template>
	<VApp>
		<VAppBar
			border="b"
			class="px-6"
			flat
		>
			<VAppBarTitle>Заявки на обучение</VAppBarTitle>
			<VSpacer />
			<UserMenu/>
			<ThemeToggle />
			<template #extension>
				<AppNav />
			</template>
		</VAppBar>
		<VMain class="h-100 overflow-hidden">
			<VContainer fluid class="px-6 h-100 d-flex flex-column overflow-hidden">
				<RouterView />
			</VContainer>
		</VMain>
		<LoadingOverlay />
		<NotifyHost />
	</VApp>
</template>
