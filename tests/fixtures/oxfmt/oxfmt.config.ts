import baseConfig from '@vocawiki/oxfmt-config'
import { defineConfig } from 'oxfmt'

// 刻意覆盖一项默认值，用于验证「展开 + 覆盖」的用法
export default defineConfig({
	...baseConfig,
	useTabs: false,
})
