# アーキテクチャ

tfm は traQ-flavored markdown の Rust 実装です。Web クライアントと Go サーバーで同じパーサーと意味情報抽出を共有し、挙動の二重実装を避けるためにリポジトリを分割しています。

## コンポーネント

`crates/tfm-core` は Markdown の解析、レンダリング、AST 構築、意味情報抽出を担います。pure Rust crate であり、wasm-bindgen / wazero / JavaScript / Go には依存しません。

`crates/tfm-web` は wasm-bindgen 向けのアダプターです。`serde-wasm-bindgen` で JavaScript の値を `tfm-core` の options と store snapshot に変換し、結果をブラウザへ返します。

`crates/tfm-wasi` は wazero 向けの WASI アダプターです。小さな C ABI 風のエクスポートを提供し、JSON の入出力で Go サーバーが pure Go のまま同じ Rust core を利用できるようにします。

`packages/tfm-web` は npm パッケージのスケルトンです。将来、生成された wasm-bindgen の成果物を同梱し、`traq-markdown-it` 互換の facade を公開します。

`go/tfmwasm` は wazero の薄いラッパーです。WASI wasm バイナリを読み込み、JSON 入力を組み立ててエクスポート関数を呼び、JSON 結果をデコードします。

## データフロー

ホストは Markdown、render/parse の options、`StoreSnapshot` をアダプターへ渡します。store データはホストコールバックではなく JSON 風のスナップショットとして渡し、テストで再現可能にし、JavaScript / WASI / Go 間で移植しやすくします。

初期実装はスタブレンダラーです。今後のパーサー実装はまず `tfm-core` を拡張し、`tfm-web` と `tfm-wasi` は薄いアダプター層のまま保つ方針です。
