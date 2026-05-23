# 差分テスト

このディレクトリは、現行の JavaScript 実装と tfm の出力を比較するテスト用です。

長期的には、同じ Markdown・options・store snapshot を `traq-markdown-it` と tfm の両方に渡し、観測可能な出力差分を報告するランナーを置きます。差分の内容が理解・合意できたものは `tests/fixtures/expected` へ昇格させます。

初期状態では `tfm-web` の wasm package と現行 `@traptitech/traq-markdown-it` devDependency がまだ未接続のため、実行構造だけを置いて `describe.skip` にしています。
