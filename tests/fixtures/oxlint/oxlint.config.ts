import baseConfig from '@vocawiki/oxlint-config'
import { defineConfig } from 'oxlint'

// 刻意追加一条项目级规则，用于验证「展开 + 覆盖」的用法
export default defineConfig({
	...baseConfig,
	rules: {
		...baseConfig.rules,
		'no-console': 'error',
	},
})
