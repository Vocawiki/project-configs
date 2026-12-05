import baseConfig from '@vocawiki/oxfmt-config'
import { defineConfig } from 'oxfmt'

export default defineConfig({
	...baseConfig,
	// 夹具是刻意保持原样的输入。其余忽略项（pnpm-lock.yaml 来自基础配置，dist、.turbo 等已在 .gitignore 中）。
	ignorePatterns: [...baseConfig.ignorePatterns, 'tests/fixtures/'],
})
