import reactConfig from '@vocawiki/oxlint-config/react'
import { defineConfig } from 'oxlint'

// 夹具没有安装 React 类型，关掉类型感知，只验证插件与规则是否生效
export default defineConfig({
	...reactConfig,
	options: { ...reactConfig.options, typeAware: false, typeCheck: false },
})
