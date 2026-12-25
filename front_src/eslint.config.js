import js from '@eslint/js'
import eslintConfigPrettier from 'eslint-config-prettier'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import vueParser from 'vue-eslint-parser'

export default tseslint.config(
	{
		ignores: ['node_modules/**', '../front/**', 'dist/**'],
	},
	js.configs.recommended,
	...tseslint.configs.recommended,
	...pluginVue.configs['flat/recommended'],
	{
		files: ['**/*.{ts,vue}'],
		languageOptions: {
			ecmaVersion: 'latest',
			sourceType: 'module',
			globals: {
				...globals.browser,
			},
		},
	},
	{
		files: ['**/*.vue'],
		languageOptions: {
			parser: vueParser,
			parserOptions: {
				parser: tseslint.parser,
				extraFileExtensions: ['.vue'],
			},
		},
	},
	{
		files: ['**/*.{ts,vue}'],
		rules: {
			'no-var': 'error',
			'prefer-const': 'error',
			eqeqeq: ['error', 'always', { null: 'ignore' }],
			curly: ['error', 'multi-line'],
			'func-style': ['error', 'declaration', { allowArrowFunctions: false }],
			'prefer-arrow-callback': 'error',
			'no-restricted-syntax': [
				'error',
				{
					selector: 'VariableDeclarator > FunctionExpression',
					message: 'Use a function declaration or an arrow callback, not a function expression.',
				},
				{
					selector: 'AssignmentExpression > FunctionExpression',
					message: 'Use a function declaration or an arrow callback, not a function expression.',
				},
				{
					selector: 'TSUnknownKeyword',
					message: 'Do not use unknown. Declare an explicit type.',
				},
				{
					selector: 'TSAnyKeyword',
					message: 'Do not use any. Declare an explicit type.',
				},
			],
			'@typescript-eslint/consistent-type-imports': [
				'error',
				{
					prefer: 'type-imports',
					fixStyle: 'inline-type-imports',
				},
			],
			'@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
			'@typescript-eslint/no-explicit-any': 'error',
			'@typescript-eslint/no-unused-vars': [
				'error',
				{
					argsIgnorePattern: '^_',
					varsIgnorePattern: '^_',
				},
			],
			'vue/block-order': [
				'error',
				{
					order: ['script', 'template', 'style'],
				},
			],
			'vue/component-api-style': ['error', ['script-setup']],
			'vue/component-name-in-template-casing': ['error', 'PascalCase'],
			'vue/define-macros-order': [
				'error',
				{
					order: ['defineOptions', 'defineProps', 'defineEmits', 'defineModel', 'defineSlots'],
				},
			],
		},
	},
	{
		files: ['vite.config.ts'],
		languageOptions: {
			globals: {
				...globals.node,
			},
		},
	},
	eslintConfigPrettier,
)
