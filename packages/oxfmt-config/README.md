# @vocawiki/oxfmt-config

Vocawiki 共享的 [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) 格式化配置。

`oxfmt` 作为 **peer dependency**，由使用方自行安装并锁定版本，配置包本身不携带 formatter。

## 安装

```bash
pnpm add -D @vocawiki/oxfmt-config oxfmt
```

## 使用

`oxfmt.config.ts`：

```ts
import baseConfig from '@vocawiki/oxfmt-config'
import { defineConfig } from 'oxfmt'

export default defineConfig({
	...baseConfig,
	printWidth: 80,
})

// 若不做任何覆盖，`oxfmt.config.ts` 可以只写一行：
export { default } from '@vocawiki/oxfmt-config'
```

## 项目级追加

以下设置与具体项目强相关，**不在共享配置里**，请在项目自己的 `oxfmt.config.ts` 中补充：

```ts
import baseConfig from '@vocawiki/oxfmt-config'
import { defineConfig } from 'oxfmt'

export default defineConfig({
	...baseConfig,
	// Tailwind 类名排序：指向项目自己的样式入口
	sortTailwindcss: {
		stylesheet: './src/theme.css',
		functions: ['cn', 'cva'],
	},
	// 自定义 import 分组，例如把自己项目的「服务端专用」导入提到最前
	sortImports: {
		...baseConfig.sortImports,
		customGroups: [
			{
				groupName: 'directive_like',
				elementNamePattern: ['@/lib/server-only'],
			},
		],
		groups: ['directive_like', ...baseConfig.sortImports.groups],
	},
})
```

## 版本兼容

本包与 `oxfmt` 的 schema 绑定，`peerDependencies` 声明为 `^0.81.0`。
Oxfmt 处于 `0.x`，配置项可能在小版本间调整，升级 `oxfmt` 时请同时确认本包是否有对应版本发布。
