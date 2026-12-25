import { useNotifyStore } from '@/store/notify'
import type { NotifyType } from '@/model/notify'

function push(type: NotifyType, text: string): void {
	useNotifyStore().push(type, text)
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

export const notify = {
	push,
	success,
	error,
	warning,
	info,
}


export function notifyResponse(code: number, message: string): void {
	const text = `${code} ${message}`
	if (code === 200) {
		notify.success(text)
		return
	}
	notify.error(text)
}