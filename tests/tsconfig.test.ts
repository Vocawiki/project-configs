import { fileURLToPath } from 'node:url'

import { expect, test } from 'vitest'

import { runCli } from './run-cli'

const fixture = (name: string) => fileURLToPath(new URL(`fixtures/${name}`, import.meta.url))

const runTsc = (cwd: string, args: string[]) =>
	runCli('tsc', ['--project', 'tsconfig.json', ...args], { cwd })

test('tsconfig 包通过 extends 被正确解析', async () => {
	const result = await runTsc(fixture('tsconfig-ok'), ['--showConfig'])

	expect(result.code, result.output).toBe(0)

	const { compilerOptions } = JSON.parse(result.output) as {
		compilerOptions: Record<string, unknown>
	}

	expect(compilerOptions.noUncheckedIndexedAccess).toBe(true)
	expect(compilerOptions.erasableSyntaxOnly).toBe(true)
	expect(compilerOptions.noEmit).toBe(true)
})

test('合规代码可以通过类型检查', async () => {
	const result = await runTsc(fixture('tsconfig-ok'), ['--noEmit'])

	expect(result.code, result.output).toBe(0)
})

test('严格选项在夹具中生效', async () => {
	const result = await runTsc(fixture('tsconfig-strict'), ['--noEmit'])

	expect(result.code).not.toBe(0)
	expect(result.output).toMatch(/undefined/u)
})
