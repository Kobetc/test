export type NotifyType = 'success' | 'error' | 'warning' | 'info'

export interface NotifyMessage {
	text: string
	color: NotifyType
}
