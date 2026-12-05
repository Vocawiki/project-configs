import { fileURLToPath } from 'node:url'

import baseConfig from '@vocawiki/oxfmt-config'
import { expect, test } from 'vitest'

import { runCli } from './run-cli'

const cwd = fileURLToPath(new URL('fixtures/oxfmt', import.meta.url))

test('默认风格', () => {
	expect(baseConfig.endOfLine).toBe('lf')
	expect(baseConfig.printWidth).toBe(100)
	expect(baseConfig.useTabs).toBe(true)
	expect(baseConfig.semi).toBe(false)
	expect(baseConfig.singleQuote).toBe(true)
})

test('共享配置与项目覆盖同时生效', async () => {
	const result = await runCli('oxfmt', ['--stdin-filepath', 'sample.ts'], {
		cwd,
		input: 'function add(a,b){return "x"+a+b;}\n',
	})

	expect(result.code, result.output).toBe(0)
	expect(result.output).toBe("function add(a, b) {\n  return 'x' + a + b\n}\n")
})
