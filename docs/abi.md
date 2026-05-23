# WASI ABI

`crates/tfm-wasi` は wazero を使う Go ホスト向けに、JSON の入出力 ABI を公開します。

## 入力

render / parse 関数は、UTF-8 JSON のポインタと長さを受け取ります。

```json
{
  "markdown": "...",
  "options": {},
  "store": {}
}
```

`options` は `RenderOptions` または `ParseOptions` に対応します。`store` は `StoreSnapshot` に対応します。

## エクスポート

- `tfm_alloc(len) -> ptr`
- `tfm_dealloc(ptr, len)`
- `tfm_render(ptr, len) -> packed_ptr_len`
- `tfm_render_inline(ptr, len) -> packed_ptr_len`
- `tfm_parse(ptr, len) -> packed_ptr_len`
- `tfm_free_result(packed_ptr_len)`

結果バッファには `RenderResult` または `ParseResult` の UTF-8 JSON が入ります。エラーは `error` フィールドを持つ JSON オブジェクトとして返します。

## ポインタ・長さのパッキング

初期 ABI では、32 ビットの wasm ポインタと 32 ビットのバイト長を `u64` に詰めます。

```text
packed = (ptr << 32) | len
```

ホストは結果バイトをコピーしたあと、必ず `tfm_free_result` を呼びます。この単純なパッキングはスケルトンには十分ですが、本番利用では oversized payload 向けに明示的な ABI エラーを追加する必要があります。

## バージョニング

将来の ABI 変更では、既存エクスポートをそのまま変更するのではなく、明示的な ABI バージョンと capability のネゴシエーションを追加します。JSON フィールドは可能な限り additive（後方互換な追加）に保ちます。
