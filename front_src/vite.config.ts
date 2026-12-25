import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'

export default defineConfig(({ command }) => ({
	base: command === 'build' ? '/test/front/' : '/',
	plugins: [vue(), vuetify({ autoImport: true })],
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src', import.meta.url)),
		},
	},
	build: {
		outDir: '../front',
		emptyOutDir: true,
	},
	server: {
		port: 5173,
		strictPort: true,
		proxy: {
			'/test/back': {
				target: 'http://localhost',
				changeOrigin: true,
			},
		},
	},
}))
