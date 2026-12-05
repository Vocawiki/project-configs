# @vocawiki/oxlint-config

Vocawiki 共享的 [Oxlint](https://oxc.rs/docs/guide/usage/linter) 检查配置。

`oxlint` 作为 **peer dependency**，由使用方自行安装并锁定版本，配置包本身不携带 linter，也不引入任何运行时依赖。

## 两个入口

| 入口                            | 适用项目     | 插件                                                            |
| ------------------------------- | ------------ | --------------------------------------------------------------- |
| `@vocawiki/oxlint-config`       | 任意 TS 项目 | `eslint` `import` `node` `oxc` `promise` `typescript` `unicorn` |
| `@vocawiki/oxlint-config/react` | React 项目   | 上面 7 个 + `react` `jsx-a11y`                                  |

为了性能，基础入口**不启用** React 相关插件。

## 安装

```bash
pnpm add -D @vocawiki/oxlint-config oxlint oxlint-tsgolint
```

## 使用

普通 TypeScript 项目，`oxlint.config.ts`：

```ts
import baseConfig from '@vocawiki/oxlint-config'
import { defineConfig } from 'oxlint'

export default defineConfig({
	...baseConfig,
	// 覆盖配置……
})

// 若不做任何覆盖，`oxlint.config.ts` 可以只写一行：
export { default } from '@vocawiki/oxlint-config'
```

React 项目，`oxlint.config.ts`：

```ts
import baseConfig from '@vocawiki/oxlint-config/react'
import { defineConfig } from 'oxlint'

export default defineConfig({
	...baseConfig,
	// 覆盖配置……
})

// 或者：
export { default } from '@vocawiki/oxlint-config/react'
```

### 追加或覆盖规则

注意 **`rules` 是整体替换**的字段，需要先展开原规则：

```ts
import baseConfig from '@vocawiki/oxlint-config/react'
import { defineConfig } from 'oxlint'

export default defineConfig({
	...baseConfig,
	rules: {
		...baseConfig.rules,
		'no-console': 'error',
		'unicorn/filename-case': ['error', { case: 'kebabCase', ignore: ['^meta\\.'] }],
	},
})
```

需要核对自己写的规则名时，可以按下面的方式自己实现一个类型（本包没有导出）。

### 规则名校验

本包导出了一个 `KnownRuleMap`，相较于 `oxlint` 的 `DummyRuleMap`，该类型去掉了索引签名，因此填写了不存在的规则会报类型错误，以便及时发现。

```ts
import type { KnownRuleMap } from '@vocawiki/oxlint-config'

const myRules = {
	'no-console': 'error',
	'no-such-rule': 'error', // 这里会报类型错误
} satisfies KnownRuleMap
```

## 与 tsconfig 的分工

`@vocawiki/tsconfig` 刻意关闭了 `noUnusedLocals`、`noUnusedParameters`，改由 `no-unused-vars` 规则负责
（支持 `^_` 前缀豁免）。因此**建议同时使用两个包**，否则未使用的变量不会被任何一方报告。

## 项目级追加

以下内容与具体项目强相关，不在共享配置里：

```ts
import reactConfig from '@vocawiki/oxlint-config/react'
import { defineConfig } from 'oxlint'

export default defineConfig({
	...reactConfig,
	rules: {
		...reactConfig.rules,
		// 允许项目自定义的副作用导入
		'import/no-unassigned-import': ['error', { allow: ['**/*.css', '@/lib/server-only'] }],
		// 组件白名单
		'jsx-a11y/anchor-has-content': ['error', { components: ['ExternalLink'] }],
		'jsx-a11y/alt-text': ['error', { img: ['WikiImage', 'WikiImageServerOnly'] }],
	},
	overrides: [
		{
			files: ['src/**/*.{ts,tsx}'],
			env: { browser: true },
		},
	],
})
```

- React 版本未指定（`settings.react.version`），需要固定时可自行补充：
  ```ts
  settings: {
  	react: {
  		version: '19.3'
  	}
  }
  ```
- `env` 只开启了 `builtin`，浏览器 / Node 全局变量请在项目的 `overrides` 中按目录声明；
- `ignorePatterns` 展开后追加，例如 `[...reactConfig.ignorePatterns, 'out/']`。

## 版本兼容

本包与 `oxlint` 的规则集绑定，`peerDependencies` 声明为 `^1.96.0`。
依赖 TS 配置文件（`oxlint.config.ts`）与子路径导出需要 Oxlint ≥ 1.96。
