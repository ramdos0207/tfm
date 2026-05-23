# .cursor

このディレクトリは Cursor エージェント向けのプロジェクト文脈を置きます。正式な設計・方針はリポジトリ直下の `docs/` と `tests/*/README.md` にあり、ここでは要約と参照だけを保持します。

## 構成

| パス | 用途 |
|------|------|
| [AGENTS.md](./AGENTS.md) | エージェント向けプロジェクト要約（最初に読む） |
| [docs/index.md](./docs/index.md) | 全ドキュメントの索引と要約 |
| [rules/](./rules/) | 作業対象に応じて適用される Cursor ルール（`.mdc`） |

## 正式ドキュメントへのリンク

- [docs/architecture.md](../docs/architecture.md) — アーキテクチャ
- [docs/compatibility-policy.md](../docs/compatibility-policy.md) — 互換性ポリシー
- [docs/abi.md](../docs/abi.md) — WASI ABI
- [tests/upstream-traq-markdown-it/README.md](../tests/upstream-traq-markdown-it/README.md) — upstream 互換テスト
- [tests/compatibility/README.md](../tests/compatibility/README.md) — tfm 固有 fixture
- [tests/differential/README.md](../tests/differential/README.md) — 差分テスト
- [packages/tfm-web/README.md](../packages/tfm-web/README.md) — npm パッケージ

詳細を変更するときは **正式ドキュメントを更新し**、必要なら [docs/index.md](./docs/index.md) の要約も合わせて直してください。
