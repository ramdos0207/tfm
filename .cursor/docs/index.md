# ドキュメント索引と要約

正式版は各リンク先。ここは Cursor 用の要約のみ。

---

## [docs/architecture.md](../../docs/architecture.md)

**要約:** tfm は traQ-flavored markdown の Rust 実装。Web と Go で挙動を共有するため monorepo を分割する。

| コンポーネント     | 責務                                             |
| ------------------ | ------------------------------------------------ |
| `crates/tfm-core`  | 解析・レンダリング・AST・意味情報（pure Rust）   |
| `crates/tfm-web`   | wasm-bindgen、`serde-wasm-bindgen` で JS ↔ core  |
| `crates/tfm-wasi`  | wazero 向け WASI、JSON in/out の C ABI 風 export |
| `packages/tfm-web` | npm、将来 `traq-markdown-it` facade              |
| `go/tfmwasm`       | wazero 薄ラッパー                                |

**データフロー:** Markdown + options + `StoreSnapshot` をアダプターへ。store はコールバックではなくスナップショットで渡し、テスト再現性とホスト間移植性を確保。

**現状:** スタブレンダラー。拡張は core 優先、アダプターは薄く保つ。

---

## [docs/compatibility-policy.md](../../docs/compatibility-policy.md)

**要約:** 現行 `traq-markdown-it` の **public API 上で観測できる挙動** に合わせる。

**互換対象（例）**

- `render` / `renderInline`
- `rawText`, `renderedText`, `plainText`, `notificationText`
- `embeddings` および mention / channel / stamp / spoiler / math / embedding 周辺の観測結果

**初期 non-goals**

- markdown-it token レベル互換
- 未文書化の内部プラグイン状態
- JS 内部モジュール構造の完全再現

JS 実装と Go 実装で差がある場合は文書化し、traQ クライアントの期待に合わせる。

---

## [docs/abi.md](../../docs/abi.md)

**要約:** `crates/tfm-wasi` が wazero ホスト向けに公開する JSON ABI。

**入力（UTF-8 JSON）**

```json
{ "markdown": "...", "options": {}, "store": {} }
```

**エクスポート**

- `tfm_alloc` / `tfm_dealloc`
- `tfm_render` / `tfm_render_inline` / `tfm_parse` → `packed_ptr_len`
- `tfm_free_result`

**結果:** `RenderResult` または `ParseResult` の JSON。エラーは `{ "error": { ... } }`。

**パッキング:** `packed = (ptr << 32) | len`。ホストはコピー後に `tfm_free_result` 必須。本番前に oversized payload の明示エラーと ABI バージョニングを追加予定。

---

## [tests/upstream-traq-markdown-it/README.md](../../tests/upstream-traq-markdown-it/README.md)

**要約:** `traPtitech/traq-markdown-it` から public API 互換テストを取り込む場所。

- 対象: `render` / `renderInline`、結果、semantic、公開 env/store
- 対象外: token、プラグイン内部、非公開モジュール
- upstream ケースは原形を維持し、正規化は最小のアダプターのみ

---

## [tests/compatibility/README.md](../../tests/compatibility/README.md)

**要約:** upstream コピーではない tfm 固有 fixture。

semantic フィールド、store 解決、エスケープ、notification、embedding、spoiler、stamp effect、移植時のエッジケースなど、アダプター横断で安定させたい挙動用。

---

## [tests/differential/README.md](../../tests/differential/README.md)

**要約:** 現行 JS 実装と tfm の出力比較。

同一の markdown / options / store で両方を実行し差分を報告。合意できた期待値は `tests/fixtures/expected` へ昇格。

---

## [packages/tfm-web/README.md](../../packages/tfm-web/README.md)

**要約:** ブラウザ向け TypeScript パッケージスケルトン。wasm-bindgen 成果物は未コミット。将来 `crates/tfm-web` のビルド出力を接続し `traq-markdown-it` 互換 facade を提供。
