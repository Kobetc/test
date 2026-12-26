<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { Routes } from '@/constants/router'
import { getVisibleNavRoutes } from '@/lib/nav'
import { useSessionStore } from '@/store/session'

const route = useRoute()
const router = useRouter()
const sessionStore = useSessionStore()
const { currentRole } = storeToRefs(sessionStore)

const items = computed(() => getVisibleNavRoutes(router.options.routes, currentRole.value ?? null))
const currentPath = computed(() => route.path)
</script>

<template>
	<VTabs
		:model-value="currentPath"
		color="primary"
	>
		<VTab
			v-for="item in items"
			:key="item.path"
			:to="item.path"
			:value="item.path"
			:exact="item.path === Routes.Home.path"
		>
			{{ item.meta?.title }}
		</VTab>
	</VTabs>
</template>
