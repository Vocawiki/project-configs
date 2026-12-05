import { fileURLToPath } from 'node:url'

import baseConfig from '@vocawiki/oxlint-config'
import reactConfig from '@vocawiki/oxlint-config/react'
import { describe, expect, test } from 'vitest'

import { runCli } from './run-cli'

const fixture = (name: string) => fileURLToPath(new URL(`fixtures/${name}`, import.meta.url))

const lint = (fixtureName: string, file: string) =>
	runCli('oxlint', [file], { cwd: fixture(fixtureName) })

describe('基础配置', () => {
	test('拦下违规代码', async () => {
		const result = await lint('oxlint', 'bad-code.ts')

		expect(result.code).not.toBe(0)
		expect(result.output).toMatch(/no-debugger/u)
	})

	test('项目级追加的规则生效', async () => {
		const result = await lint('oxlint', 'bad-code.ts')

		expect(result.output).toMatch(/no-console/u)
	})

	test('合规代码通过检查', async () => {
		const result = await lint('oxlint', 'good-code.ts')

		expect(result.code, result.output).toBe(0)
	})

	test('不启用 React 插件', () => {
		expect(baseConfig.plugins).not.toContain('react')
		expect(baseConfig.plugins).not.toContain('jsx-a11y')
	})
})

describe('React 配置', () => {
	test('在基础配置之上启用 React 插件', () => {
		expect(reactConfig.plugins).toContain('react')
		expect(reactConfig.plugins).toContain('jsx-a11y')
		expect(reactConfig.rules['react/self-closing-comp']).toBe('error')
	})

	test('jsx-a11y 规则生效', async () => {
		const result = await lint('oxlint-react', 'bad-component.tsx')

		expect(result.code).not.toBe(0)
		expect(result.output).toMatch(/jsx-a11y\(alt-text\)/u)
	})
})
