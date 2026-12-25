import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { NotifyMessage, NotifyType } from '@/model/notify'

export const useNotifyStore = defineStore('notify', () => {
	const messages = ref<NotifyMessage[]>([])

	function push(type: NotifyType, text: string): void {
		messages.value.push({
			text,
			color: type,
		})
	}

	function success(text: string): void {
		push('success', text)
	}

	function error(text: string): void {
		push('error', text)
	}

	function warning(text: string): void {
		push('warning', text)
	}

	function info(text: string): void {
		push('info', text)
	}

	return { messages, push, success, error, warning, info }
})
