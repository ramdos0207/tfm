# 互換性ポリシー

tfm は現行の `traq-markdown-it` の public API における **観測可能な挙動** の互換を目指します。

## 互換対象

初期の互換テストスイートは、公開されているレンダリング API と観測可能な出力を対象とします。

- `render` と `renderInline`
- `rawText`
- `renderedText`
- `plainText`
- `notificationText`
- `embeddings`
- 呼び出し側から見える spoiler / stamp / mention / channel / math / embedding 周辺の挙動

## 初期の non-goals

- markdown-it の token レベル互換
- 未文書化の内部プラグイン状態
- JavaScript 内部モジュール構造の完全再現

これらは、実際の利用者がその挙動に依存していることが明らかになった場合にのみ再検討します。
