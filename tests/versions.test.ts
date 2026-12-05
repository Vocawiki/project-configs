import { readdir, readFile } from 'node:fs/promises'

import { expect, test } from 'vitest'

interface PackageManifest {
	name: string
	version: string
}

const PACKAGES_DIR = new URL('../packages/', import.meta.url)

const readPackages = async (): Promise<PackageManifest[]> => {
	const entries = await readdir(PACKAGES_DIR, { withFileTypes: true })
	const dirs = entries.filter((entry) => entry.isDirectory())

	return Promise.all(
		dirs.map(
			async ({ name }) =>
				JSON.parse(
					await readFile(new URL(`${name}/package.json`, PACKAGES_DIR), 'utf-8'),
				) as PackageManifest,
		),
	)
}

const describePackages = (packages: PackageManifest[]) =>
	packages.map(({ name, version }) => `${name}@${version}`).join('、')

// 发布工作流在 tag 上触发时，GitHub 会把 tag 名放在 GITHUB_REF_NAME 里。
// 其他场合（本地运行、分支上的 CI、workflow_dispatch）拿到的不是 tag，跳过与 tag 的比对。
const refName = process.env.GITHUB_REF_NAME
const releaseVersion = refName?.startsWith('v') ? refName.slice(1) : undefined

test('所有包的版本号保持一致', async () => {
	const packages = await readPackages()

	expect(packages.length).toBeGreaterThan(0)
	expect(new Set(packages.map(({ version }) => version)).size, describePackages(packages)).toBe(1)
})

test.skipIf(!releaseVersion)('版本号与发布 tag 一致', async () => {
	const packages = await readPackages()
	const mismatched = packages.filter(({ version }) => version !== releaseVersion)

	expect(
		mismatched.map(({ name, version }) => `${name}@${version}`),
		`tag: v${releaseVersion}`,
	).toEqual([])
})
