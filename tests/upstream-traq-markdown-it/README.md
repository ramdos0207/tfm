# upstream traq-markdown-it 互換テスト

このディレクトリは、現行の `traPtitech/traq-markdown-it` から取り込む public API 互換テスト用です。

対象は `render` / `renderInline`、レンダリング結果、意味情報抽出、公開されている env / store 入力など、サポートされている public API 経由で観測できる挙動 です。markdown-it の token、プラグイン内部状態、非公開モジュール構成は初期スイートの対象外です。

今後の取り込みでは、upstream のケースをできるだけ原形に近い形で保ち、tfm 側で入力や出力の正規化が必要な場合のみ小さなアダプター層を挟みます。
