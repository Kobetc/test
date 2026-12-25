<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useLoadingStore } from '@/store/loading'

const loadingStore = useLoadingStore()
const { visible } = storeToRefs(loadingStore)
</script>

<template>
	<VOverlay
		:model-value="visible"
		persistent
		class="align-center justify-center"
	>
		<VProgressCircular indeterminate />
	</VOverlay>
</template>
