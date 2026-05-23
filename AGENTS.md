# tfm — エージェント向け要約

traQ-flavored markdown の Rust 実装 **tfm**。現行 `traq-markdown-it` と **観測可能な挙動** の互換を目指し、同一 core を Web（wasm-bindgen）と Go サーバー（wazero + WASI）で共有する。

## レイヤー（変更の優先順位）

1. **`crates/tfm-core`** — 解析・レンダリング・AST・意味情報。pure Rust（wasm/JS/Go 非依存）
2. **`crates/tfm-web`** — ブラウザ向け wasm-bindgen アダプター（薄い）
3. **`crates/tfm-wasi`** — Go 向け WASI + JSON ABI アダプター（薄い）
4. **`packages/tfm-web`** — npm / `traq-markdown-it` 互換 facade（将来）
5. **`go/tfmwasm`** — wazero 薄ラッパー

パーサー本実装は **まず core**。アダプターにロジックを増やさない。

## データモデルの要点

- ホストは `StoreSnapshot` を **JSON 風スナップショット** で渡す（コールバックではない）
- 公開 API: `render` / `render_inline` / `parse`
- 結果に semantic（mentions, channels, stamps, spoilers, embeddings 等）と `rawText` / `renderedText` / `plainText` / `notificationText`

## 互換性（短縮）

- **対象**: public API の `render` / `renderInline` と上記テキスト・semantic の観測結果
- **non-goals**: markdown-it token 互換、未文書化プラグイン状態、JS 内部モジュール構造の再現

→ 詳細: [docs/compatibility-policy.md](../docs/compatibility-policy.md)

## WASI / Go（短縮）

- 入力 JSON: `{ "markdown", "options", "store" }`
- エクスポート: `tfm_alloc` / `tfm_dealloc` / `tfm_render` / `tfm_render_inline` / `tfm_parse` / `tfm_free_result`
- 戻り値: `packed = (ptr << 32) | len` → コピー後 `tfm_free_result`

→ 詳細: [docs/abi.md](../docs/abi.md)

## テスト配置

| ディレクトリ                       | 役割                                           |
| ---------------------------------- | ---------------------------------------------- |
| `tests/upstream-traq-markdown-it/` | 現行 JS ライブラリの public API テスト取り込み |
| `tests/compatibility/`             | tfm 固有の安定 fixture                         |
| `tests/differential/`              | JS 実装 vs tfm の差分                          |
| `tests/fixtures/`                  | markdown + expected JSON                       |

## 検証コマンド

```bash
cargo fmt --all --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
cargo build -p tfm-web --target wasm32-unknown-unknown
cargo build -p tfm-wasi --target wasm32-wasip1
npm ci && npm test
go test ./go/tfmwasm/...
```

## ドキュメント索引

全てのドキュメントは日本語で作成する。
主要なドキュメントは docs以下にあるほか、 .cursor/docs/index.md にドキュメントの要約と索引がある。
