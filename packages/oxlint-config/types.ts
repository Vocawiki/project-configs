import type { DummyRuleMap } from 'oxlint'
import type { OmitIndexSignature } from 'type-fest'

/**
 * 去掉 `DummyRuleMap` 的索引签名，只保留已知的规则名，
 * 这样在 `satisfies` 时能发现规则名拼写错误。
 */
export type KnownRuleMap = OmitIndexSignature<DummyRuleMap>
