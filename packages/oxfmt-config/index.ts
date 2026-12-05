import type { OxfmtConfig } from 'oxfmt'

/**
 * Vocawiki 共享的 Oxfmt 配置。
 *
 * 只包含与具体项目无关的部分，项目级设置（例如 `sortTailwindcss.stylesheet`、
 * `sortImports.customGroups`）请在项目自己的 `oxfmt.config.ts` 中追加。
 */
const baseConfig = {
	endOfLine: 'lf',
	printWidth: 100,
	tabWidth: 2,
	useTabs: true,
	semi: false,
	singleQuote: true,
	sortImports: {
		newlinesBetween: false,
		groups: [
			'builtin',
			{ newlinesBetween: true },
			'external',
			{ newlinesBetween: true },
			'internal',
			{ newlinesBetween: true },
			'parent',
			'sibling',
			'index',
			{ newlinesBetween: true },
			'side_effect',
			'style',
			'unknown',
		],
	},
	sortPackageJson: false,
	overrides: [
		{
			// 样式文件沿用 4 空格缩进与双引号，避免与 CSS 生态的常见写法冲突
			files: ['*.{css,scss,sass,less}'],
			options: {
				tabWidth: 4,
				singleQuote: false,
			},
		},
	],
	ignorePatterns: ['pnpm-lock.yaml'],
} as const satisfies OxfmtConfig

export default baseConfig
