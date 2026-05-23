# upstream テスト移行 TODO

| upstream テスト | 現在の配置 | 状態 | 方針 |
|---|---|---|---|
| `traQMarkdownIt.test.ts` | `public/` | 一部有効 | stub の smoke test を 1 件だけ有効にし、`tfm-web` compat が成熟したら upstream ケースを順次有効化する |
| `InlineRenderer.test.ts` | `public/` | skip | 観測可能な rendered-text 挙動を `tfm-core` fixture へ移植する。必要がない限り markdown-it 内部には合わせない |
| `container.test.ts` | 未取り込み | todo | container 記法の observable render behavior として取り込む。markdown-it plugin 内部依存があれば `internal/` に分類する |
| `embeddingExtractor.spec.ts` | `internal/` | skip | ケースを `tfm-core` semantic fixture へ移植する |
| `embeddingReplacer.spec.ts` | 未取り込み | todo | embedding replacement の observable behavior を確認し、public API で観測できる部分を fixture 化する |
| `highlight.test.ts` | 未取り込み | todo | code block highlight の observable render behavior として取り込む。highlight.js 内部互換は non-goal とする |
| `json.test.ts` | `internal/` | skip | validation/render 挙動を `tfm-core` テストへ移植する。public API が必要とする場合のみ shim を実装する |
| `stamp.test.ts` | `internal/` | skip | まず観測可能な stamp render ケースを移植する |
| `stampCss.test.ts` | 未取り込み | todo | stamp CSS/helper 出力のうち public に観測される挙動だけを分類する。CSS 生成そのものが tfm の責務か確認する |
| `util.test.ts` | 未取り込み | todo | public behavior に関係する utility だけを compat fixture へ移植する。JS 内部 utility 互換は原則 non-goal |

## upstream test utility / fixture

| upstream ファイル | 現在の配置 | 状態 | 方針 |
|---|---|---|---|
| `setupMd.ts` | `setupMd.ts` | コピー済み | upstream test 用 store/setup utility として保持し、差し替えは adapter 側に寄せる |
| `stamp.html` | 未取り込み | todo | `stamp.test.ts` / `stampCss.test.ts` に必要なら fixture としてコピーする |

## upstream snapshot ファイル

| snapshot | 状態 | 方針 |
|---|---|---|
| `traQMarkdownIt.test.ts.snap` | コピー済み | upstream public render ケースを有効化するときに再利用する |
| `embeddingExtractor.spec.ts.snap` | コピー済み | internal compatibility shim が必要になった場合のみ再利用する |
| `embeddingReplacer.spec.ts.snap` | 未取り込み | `embeddingReplacer.spec.ts` を取り込むときに合わせてコピーする |
