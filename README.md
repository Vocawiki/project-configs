# Vocawiki 项目配置

Vocawiki 各个项目共用的 **TypeScript**、**Oxfmt**、**Oxlint** 配置，以 npm 包的形式集中维护，避免在每个仓库里重复复制一份配置。

基于 [Turborepo](https://turborepo.com) + [pnpm](https://pnpm.io) 的 monorepo，使用 [tsdown](https://tsdown.dev) 构建产物，通过 GitHub Actions 发布到 npm。

## 包一览

| 包                                                            | 说明                                       | peer dependency |
| ------------------------------------------------------------- | ------------------------------------------ | --------------- |
| [`@vocawiki/tsconfig`](packages/tsconfig/README.md)           | 共享 `tsconfig.json` 基础项                | —               |
| [`@vocawiki/oxfmt-config`](packages/oxfmt-config/README.md)   | 共享 Oxfmt 格式化配置                      | `oxfmt`         |
| [`@vocawiki/oxlint-config`](packages/oxlint-config/README.md) | 共享 Oxlint 检查配置（含 `/react` 子路径） | `oxlint`        |

## 环境要求

- Node.js **≥ 26**
- pnpm **≥ 12**

## 快速开始

```bash
pnpm add -D @vocawiki/tsconfig @vocawiki/oxfmt-config @vocawiki/oxlint-config oxfmt oxlint
```

`tsconfig.json`：

```jsonc
{
	"extends": "@vocawiki/tsconfig/base",
}
```

`oxfmt.config.ts`：

```ts
// 如果你需要额外配置：
import baseConfig from '@vocawiki/oxfmt-config'
import { defineConfig } from 'oxfmt'

export default defineConfig({
	...baseConfig,
	printWidth: 80,
})

// 或者如果你不需要额外配置：
export { default } from '@vocawiki/oxfmt-config'
```

`oxlint.config.ts`（普通 TypeScript 项目）：

```ts
// 如果你需要额外配置：
import baseConfig from '@vocawiki/oxlint-config'
import { defineConfig } from 'oxlint'

export default defineConfig({
	...baseConfig,
	rules: {
		...baseConfig.rules,
		// 自定义规则……
	},
})

// 或者如果你不需要额外配置：
export { default } from '@vocawiki/oxlint-config'
```

`oxlint.config.ts`（React 项目，额外启用 `react` 与 `jsx-a11y` 插件）：

```ts
export { default } from '@vocawiki/oxlint-config/react'
```

各包的详细用法、可覆盖项与注意事项见各自的 README。

## 目录结构

```
.
├── .github/workflows/     # CI 与发布流程
├── packages/
│   ├── tsconfig/          # @vocawiki/tsconfig（纯 JSON，无需构建）
│   ├── oxfmt-config/      # @vocawiki/oxfmt-config：index.ts + tsdown.config.ts
│   └── oxlint-config/     # @vocawiki/oxlint-config：index.ts、react.ts、types.ts + tsdown.config.ts
├── tests/                 # 配置包的测试与夹具
│   ├── fixtures/          # 带各自配置的迷你项目，由测试直接驱动 CLI
│   └── *.test.ts
├── oxfmt.config.ts        # 本仓库自身的格式化配置（直接复用 @vocawiki/oxfmt-config）
├── oxlint.config.ts       # 本仓库自身的检查配置（直接复用 @vocawiki/oxlint-config）
├── tsconfig.json          # 本仓库自身的类型检查配置（复用 @vocawiki/tsconfig）
├── vitest.config.ts
└── turbo.json
```

每个包只有一层：入口 `index.ts`、`tsdown.config.ts`、`tsconfig.json` 直接放在包根，不再套 `src/`。

本仓库自己也使用发布的这几个包（通过 `workspace:*` 链接），因此**仓库里的配置就是使用者实际拿到的配置**。

依赖版本统一在 `pnpm-workspace.yaml` 的 [`catalog`](https://pnpm.io/catalogs) 中声明，各 `package.json` 写 `"catalog:"`，
升级时只改一处。

## 本地开发

```bash
pnpm install     # 安装依赖
pnpm build       # turbo 构建全部包
pnpm test        # vitest run
pnpm lint        # Oxlint 检查，已包含类型检查
pnpm lint:tsc    # 类型检查
pnpm fmt         # Oxfmt 格式化
pnpm check       # 依次执行 fmt → lint → build → test
```

`lint` 与 `fmt` 都带了 `--disable-nested-config`：`tests/fixtures/` 下的夹具各自带有 `oxlint.config.ts` /
`oxfmt.config.ts`，只有测试以夹具目录为 `cwd` 时才应当生效，仓库根目录的检查不应把它们当作嵌套配置加载。

### 包的入口指向

遵循 [Turborepo 的推荐](https://turborepo.dev/docs/guides/tools/typescript#creating-entrypoints-to-the-package)，将 `packages/*/package.json` 的 `exports.*` 或 `exports.*.types` 指向包的源码（`index.ts`、`react.ts`），这样你的编辑器就能始终与代码中的最新接口保持同步；发布时由 `publishConfig` 覆盖为对应的 `dist/*.js` 与 `dist/*.d.ts`。

示例：

```json
{
	"exports": {
		".": {
			"types": "./index.ts",
			"default": "./dist/index.js"
		}
	},
	"publishConfig": {
		"exports": {
			".": {
				"types": "./dist/index.d.ts",
				"default": "./dist/index.js"
			}
		}
	}
}
```

不使用过时的 `main` 字段。

新增或改动入口时请同时维护 `publishConfig.exports`。

## 测试

测试用 [Vitest](https://vitest.dev) 驱动**真实的 CLI**（`tsc` / `oxfmt` / `oxlint`），
验证「使用者拿到配置后会发生什么」，而不只是断言对象字段：

| 测试                    | 夹具              | 验证内容                                                          |
| ----------------------- | ----------------- | ----------------------------------------------------------------- |
| `tsconfig.test.ts`      | `tsconfig-ok`     | `extends` 能被解析，严格选项确实生效（`--showConfig` + 编译通过） |
|                         | `tsconfig-strict` | 违规代码会编译失败（证明 `noUncheckedIndexedAccess` 已应用）      |
| `oxfmt-config.test.ts`  | `oxfmt`           | 经 stdin 格式化后的输出符合共享风格，且项目级覆盖有效             |
| `oxlint-config.test.ts` | `oxlint`          | 违规代码被拦下、项目追加的规则生效、合规代码通过                  |
|                         | `oxlint-react`    | `/react` 入口启用 `react` 与 `jsx-a11y`，规则实际生效             |
| `versions.test.ts`      | —                 | 三个包的版本号一致；在 tag 上运行时还与 tag 一致                  |

夹具是 `tests/fixtures/` 下的真实文件，每个目录都是一份可直接运行的最小项目：

- 夹具里的 `oxfmt.config.ts` / `oxlint.config.ts` / `tsconfig.json` 通过包名引用（`@vocawiki/*`），
  解析会沿目录向上找到仓库根的 `node_modules`，测的就是使用者真实的接入方式；
- 夹具刻意包含违规、未格式化的代码，因此根 `oxfmt.config.ts`、`oxlint.config.ts` 的 `ignorePatterns` 里列了
  `tests/fixtures/`，根 `tsconfig.json` 也把它 `exclude` 掉。其余常规路径（`node_modules`、`dist`、`.turbo`）
  已在 `.gitignore` 中，Oxlint / Oxfmt 会自行忽略，**不需要在配置里重复声明**。

新增或调整配置行为时，请同时补一条对应的测试；`发布到 npm` 工作流会在发布前强制跑一遍。

## 发布流程

版本号在所有包之间保持**同步**（lockstep），一个 tag 对应三个包的同一次发布。

1. 修改三个 `packages/*/package.json` 的 `version` 为同一个新版本号；
2. 提交并打 tag：`git tag v0.2.0 && git push origin main --tags`；
3. GitHub Actions 的 `发布到 npm` 工作流会自动：
   - 运行 `pnpm run lint`、`pnpm run build` 与 `pnpm run test`；
   - 其中 `tests/versions.test.ts` 会读取 `GITHUB_REF_NAME`，校验三个包的版本号彼此一致且与 tag 一致，不一致则测试失败、不会发布；
   - 执行 `pnpm -r publish --access public --no-git-checks --provenance`。

### 需要配置的密钥

在仓库的 **Settings → Secrets and variables → Actions** 中添加：

| 名称        | 说明                                                                                   |
| ----------- | -------------------------------------------------------------------------------------- |
| `NPM_TOKEN` | npm 的 Automation Token（需对 `@vocawiki` scope 有发布权限），用于 `NODE_AUTH_TOKEN`。 |

`--provenance` 依赖 `id-token: write` 权限（工作流已声明），发布后 npm 页面会显示构建来源。

## 新增一个配置包

1. 在 `packages/` 下新建目录，`name` 使用 `@vocawiki/<用途>-config` 之类的命名；
2. 参照 `packages/oxfmt-config` 的 `package.json`、`tsconfig.json`、`tsdown.config.ts` 编写（入口放包根，`exports` 与
   `publishConfig.exports` 同步维护，多个入口时两边都要列全）；
3. 依赖版本写进 `pnpm-workspace.yaml` 的 `catalog`，`package.json` 里用 `"catalog:"` 引用；
4. 在根 `package.json` 的 `devDependencies` 中加入 `"@vocawiki/<包名>": "workspace:*"`；
5. 在 `tests/fixtures/` 中加一份夹具，并在 `tests/` 里补对应测试（版本号检查会自动扫描 `packages/*`，无需登记）；
6. 补充该包的 README，并在本文件的「包一览」中加一行。
