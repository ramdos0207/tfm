# upstream traq-markdown-it conformance tests

このディレクトリは、`traPtitech/traq-markdown-it` の既存テストを `tfm` の conformance suite として利用するためのものです。

upstream の出典:

- repository: https://github.com/traPtitech/traq-markdown-it
- upstream commit: `04754300cfb89aadb63f4f83830f156722a94411`
- upstream version: `@traptitech/traq-markdown-it@7.1.0`

## 互換対象

主な対象は、public API 経由で観測できる挙動です。特に以下を重視します。

- `traQMarkdownIt` class / function 相当の public API
- `render`
- `renderInline`
- `rawText`
- `renderedText`
- `embeddings`
- stamp / spoiler / mention / channel / math / embedding の観測可能な挙動

## 初期 non-goals

初期段階では、以下の再現は目指しません。

- markdown-it token level の互換性
- JavaScript 内部 plugin 実装の互換性
- 文書化されていない中間状態や private module 構造

## 移行方針

upstream 由来のテストは、可能な限り元ファイルに近い形を保ちます。upstream の JavaScript 内部実装と `tfm` の差し替えは、`adapter/`、Jest の module alias、setup file 側で吸収します。

markdown-it plugin 内部や未実装の `tfm` 挙動に依存するテストは、このディレクトリ内で分類したうえで、理由付きの `skip` または `todo` として残します。元の意図と無関係な assertion へ黙って書き換えないでください。

upstream 由来のコードと snapshot には、`LICENSE.note.md` の license note を保持します。
