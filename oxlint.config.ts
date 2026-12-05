import baseConfig from '@vocawiki/oxlint-config'
import { defineConfig } from 'oxlint'

export default defineConfig({
	...baseConfig,
	// 夹具刻意包含违规代码。node_modules、dist、.turbo 已在 .gitignore 中，无需在此重复声明。
	ignorePatterns: ['tests/fixtures/'],
	rules: {
		...baseConfig.rules,
		'node/no-process-env': ['error', { allowedVariables: ['GITHUB_REF_NAME'] }],
	},
})
