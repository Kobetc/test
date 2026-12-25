import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useLoadingStore = defineStore('loading', () => {
	const pending = ref(0)
	const visible = computed(() => pending.value > 0)

	function start(): void {
		pending.value += 1
	}

	function stop(): void {
		if (pending.value > 0) {
			pending.value -= 1
		}
	}

	return { pending, visible, start, stop }
})
