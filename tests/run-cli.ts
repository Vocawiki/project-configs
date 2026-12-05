import { spawn } from 'node:child_process'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

export interface CliResult {
	/** 进程退出码 */
	code: number
	/** stdout 与 stderr 的合并内容 */
	output: string
}

const binPath = (specifier: string) =>
	fileURLToPath(new URL(`../node_modules/${specifier}`, import.meta.url))

/**
 * 各个 CLI 的入口脚本。都用 `node <脚本>` 的方式启动，
 * 避免依赖 `.bin` 里的 shell/cmd 中间层，跨平台行为一致。
 */
const BINARIES = {
	oxfmt: binPath('oxfmt/bin/oxfmt'),
	oxlint: binPath('oxlint/bin/oxlint'),
	tsc: binPath('@typescript/native/bin/tsc'),
} as const

export const runCli = (
	bin: keyof typeof BINARIES,
	args: string[],
	options: { cwd: string; input?: string },
): Promise<CliResult> =>
	new Promise((resolve, reject) => {
		const child = spawn(process.execPath, [BINARIES[bin], ...args], {
			cwd: options.cwd,
			// 关掉颜色，便于对输出做文本断言
			env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' },
		})

		let output = ''

		child.stdout.setEncoding('utf-8')
		child.stderr.setEncoding('utf-8')
		child.stdout.on('data', (chunk: string) => {
			output += chunk
		})
		child.stderr.on('data', (chunk: string) => {
			output += chunk
		})
		child.on('error', reject)
		child.on('close', (code) => {
			resolve({ code: code ?? -1, output })
		})

		child.stdin.end(options.input ?? '')
	})
