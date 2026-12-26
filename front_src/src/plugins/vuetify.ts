import { h } from 'vue'
import { createVuetify, type IconProps, type IconSet } from 'vuetify'
import { aliases } from 'vuetify/iconsets/md'
import { ru } from 'vuetify/locale'
import 'material-symbols/outlined.css'
import 'vuetify/styles'

const msOutlined: IconSet = {
	component: (props: IconProps) => h(props.tag, { class: 'material-symbols-outlined' }, String(props.icon ?? '')),
}

export const vuetify = createVuetify({
	locale: {
		locale: 'ru',
		messages: { ru },
	},
	theme: {
		defaultTheme: 'system',
		themes: {
			light: {
				colors: {
					background: '#f4f6f8',
					surface: '#ffffff',
				},
			},
			dark: {
				colors: {
					background: '#14171c',
					surface: '#1b1f26',
				},
			},
		},
	},
	icons: {
		defaultSet: 'msOutlined',
		aliases,
		sets: { msOutlined },
	},
})
