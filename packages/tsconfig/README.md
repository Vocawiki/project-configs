# @vocawiki/tsconfig

Vocawiki 共享的 TypeScript 配置。

内容源自 `vocawiki-frontend` 的 `tsconfig.base.json`，只保留与具体项目无关的编译选项：
它**不包含** `target`、`module`、`lib`、`paths`、`include` 等与运行环境强绑定的字段，请在使用项目中自行补充。

## 安装

```bash
pnpm add -D @vocawiki/tsconfig
```

## 使用

```json
{
	"extends": "@vocawiki/tsconfig/base"
}
```

最小的可用示例：

```json
{
	"extends": "@vocawiki/tsconfig/base",
	"compilerOptions": {
		"target": "esnext",
		"module": "esnext",
		"lib": ["ESNext"]
	}
}
```

## 刻意关闭的配置项

```jsonc
"noUnusedLocals": false,
"noUnusedParameters": false,
```

未使用的变量与参数交给 [Oxlint](../oxlint-config/README.md) 检查：Lint 支持 `_` 前缀约定、能识别仅类型层面的使用，且报错位置与修复建议更友好。

## 常见搭配

```bash
pnpm add -D @vocawiki/tsconfig
```

`package.json`：

```json
{
	"scripts": {
		"lint:tsc": "tsc --noEmit"
	}
}
```
