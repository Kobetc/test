import { createVuetify } from 'vuetify'
import { aliases, md } from 'vuetify/iconsets/md'
import { ru } from 'vuetify/locale'
import 'material-design-icons-iconfont/dist/material-design-icons.css'
import 'vuetify/styles'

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
		defaultSet: 'md',
		aliases,
		sets: { md },
	},
})
