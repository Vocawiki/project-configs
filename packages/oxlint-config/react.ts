// oxlint-disable import/extensions -- oxlint.config.ts 的解析器要求必须使用后缀

import type { OxlintConfig } from 'oxlint'

import type { KnownRuleMap } from './types.ts'
import baseConfig from './index.ts'

const ERROR = 'error' as const
const OFF = 'off' as const

/**
 * 面向 React 项目的 Oxlint 配置。
 *
 * 在基础配置之上启用 `react` 与 `jsx-a11y` 插件，并把 React 专属规则集中在这里。
 * 项目级设置（例如组件白名单）请在自己的 `oxlint.config.ts` 中展开后再追加。
 */
const reactConfig = {
	...baseConfig,
	plugins: [...baseConfig.plugins, 'react', 'jsx-a11y'],
	rules: {
		...baseConfig.rules,

		// React 与 jsx-a11y 专属规则。
		// `categories` 已开启的规则无需重复声明，这里只放需要定制选项、
		// 或属于 `style` 类别（该类别整体关闭）的规则。

		// 对 React 函数组件无用
		'react/no-set-state': OFF,
		'react/prefer-es6-class': OFF,
		'react/state-in-constructor': OFF,

		// 对 React Compiler 无用
		'react/no-object-type-as-default-prop': OFF,

		// Correctness
		'jsx-a11y/no-redundant-roles': [ERROR, { ul: ['list'], ol: ['list'], li: ['listitem'] }],

		// Suspicious
		'import/no-unassigned-import': [ERROR, { allow: ['**/*.css'] }], // 允许样式文件副作用导入
		'react/react-in-jsx-scope': OFF, // 新 JSX 转换不需要显式引入 React
		'react/no-danger': OFF,
		'react/no-multi-comp': OFF,
		'react/jsx-no-literals': OFF,
		'react/forbid-component-props': OFF,
		'react/todo': OFF, // 仅当您需要查看编译器跳过了哪些代码时才启用此规则；上游默认将其关闭。

		// Restriction
		'react/jsx-filename-extension': [ERROR, { allow: 'as-needed', extensions: ['jsx', 'tsx'] }],
		'react/only-export-components': [ERROR, { allowExportNames: ['getStaticProps'] }],

		// Style
		'react/function-component-definition': ERROR,
		'react/hook-use-state': ERROR,
		'react/jsx-boolean-value': ERROR,
		'react/jsx-curly-brace-presence': ERROR,
		'react/jsx-fragments': ERROR,
		'react/jsx-handler-names': ERROR,
		'react/jsx-pascal-case': ERROR,
		'react/no-redundant-should-component-update': ERROR,
		'react/self-closing-comp': ERROR,
	} as const satisfies KnownRuleMap,
} as const satisfies OxlintConfig

export default reactConfig
