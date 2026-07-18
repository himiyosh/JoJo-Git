# Design System

この文書は、JoJo-Git スライドの視覚・構成・発表運用に関する実装契約です。戦略は `PRODUCT.md`、変更手順は `AGENTS.md`、実行方法は `README.md` を参照してください。

## 1. Design intent

### Scene

会議室やイベント会場のやや暗い環境で、Git に不安がある受講者が、プロジェクター越しでも図と短い結論を追いながら「いまどこにいて、次に何を確認するか」を理解する。

### Visual strategy

- **色戦略:** 濃紺の面を主体に、Git オレンジを判断や現在地の強調へ限定して使う。微細なグリッド、grain、天面光で投影面に奥行きを出す。
- **比喩:** 付箋、写真、地図、同期の差分を、装飾ではなく概念図として使う。
- **密度:** 1枚1メッセージ。見出し、図解、結論が同じ主張へ収束する。
- **人格:** 親しみやすいが軽薄ではなく、構造的だが威圧しない。

### Rule hierarchy

| Layer | Portability | Contract |
| --- | --- | --- |
| **A · Universal** | 題材を越えて維持 | 3rem安全域、結論型見出し、1枚1メッセージ、CRAP、150〜350字ノート、目次→本文→資料→用語→closing |
| **B · Brand** | 構造を維持し値を差し替え | JoJoロゴ、暗色面、章表示、ページ番号。Gitではオレンジ、付箋、写真、履歴グラフ |
| **C · Implementation** | 必要性を確認して移植 | Vueコンポーネント、glossary往復、静的Reader生成、frontmatter、Pages base補正、Playwright QA |

AIAgent 固有の題材、cyan/purple、マスコット、31枚/5章、RevealTabsの存在自体は移植しない。用語集のように初学者の認知負荷を下げる機能は、Git語彙へ差し替え、アクセシビリティを修正してC層として採用する。

### Non-goals

- Git コマンドの網羅的なリファレンス
- 文章だけで完結する研修テキスト
- 980pxの固定スライドを単純縮小し、それをモバイル対応と呼ぶこと
- ネオン色、過剰なグラデーション、ガラス表現による未来感
- 同じカードを反復して情報を均質化すること
- 危険な操作を短い成功例として見せること

## 2. Canvas and safe area

| 項目 | 規格 |
| --- | --- |
| アスペクト比 | 16:9 |
| 論理キャンバス | 980px |
| 標準パディング | 上下左右 3rem |
| 表紙パディング | 上下左右 3rem |
| 本文配置 | 原則として縦方向中央 |
| 章区切り | `layout: section` |

Slidev は画面幅に合わせてキャンバス全体を拡縮する。投影用スライドでは要素を積み替えず、16:9 内で常に読める文字量と余白を守る。スマートフォンでの個人閲覧は、別サーフェスの Reader が通常のWeb文書として再配置して担う。

固定位置のフッターを考慮し、本文は下端へ詰めない。見出し、図、結論の間に意味のある間隔を置き、余白を単なる残りではなく視線誘導として使う。

## 3. Color

実装上の正本は `style.css` の `:root` とする。

| Token | Value | Role |
| --- | --- | --- |
| `--bg-0` | `#07080d` | 背景の基準色 |
| `--bg-1` | `#0b0d15` | 背景グラデーションの補助色 |
| `--ink` | `#e9edf6` | 主文字 |
| `--ink-soft` | `#c6cdda` | 本文、補足 |
| `--muted` | `#8b93a7` | 第二情報 |
| `--line` | `rgba(255, 255, 255, .08)` | 境界線 |
| `--brand-a` | `#f9a13a` | アンバー、主要強調 |
| `--brand-b` | `#f0502f` | Git オレンジ、操作・図形 |
| `--accent-warm` | `#fde047` | 現在地、重要な結論 |
| `--accent-warn` | `#fb7185` | 注意、リスク |
| `--surface` | top-lit dark gradient | カードや図の面材 |
| `--surface-shadow` | inner highlight + soft shadow | 背景との階層差 |

### Usage

- 背景と主文字は高コントラストを保つ。
- `--muted` は補足だけに使い、主要説明へ使わない。
- Git オレンジは操作対象と図の因果関係に使う。
- アンバーは現在地、見出し、主要な判断の強調に使う。
- ローズは警告とリスクだけに使う。
- エラー、成功、警告は色に加えて、ラベル、形、アイコン、文章で区別する。
- グラデーション文字は禁止する。強調は単色、太さ、サイズ、位置で作る。

本文は WCAG 2.2 AA の 4.5:1、太字・大文字は 3:1 以上を目標とする。投影による黒浮きや彩度低下も考慮し、境界ぎりぎりの配色を避ける。

## 4. Typography

| Role | Typeface | Guidance |
| --- | --- | --- |
| 日本語本文・見出し | Noto Sans JP | 600–900、本文は 1.5–1.7 の行高 |
| コード・ラベル | JetBrains Mono | コマンド、用語、タグだけに限定 |
| Slidev fallback | Arial / sans-serif | フォント取得失敗時 |

### Scale

- 表紙タイトル: 最大 3.5rem
- 通常見出し: 約 1.85rem
- 章番号: 最大 14.5rem。数字付き章扉の右側専用領域に限る
- 本文: 約 0.92rem
- 補足: 0.7–0.82rem

### Rules

- h1–h3 は `text-wrap: balance`、長い本文は `text-wrap: pretty` を基本とする。
- 日本語は `word-break: auto-phrase` を使い、不自然な語中分割を避ける。
- コード以外の長文を等幅フォントにしない。
- 1行を長くしすぎず、本文ブロックは概ね 65–75 字相当に収める。
- 句読点や助詞を行頭・行末に孤立させない。述語を「統合 / しない」のように分けず、改行は意味の区切りで行う。
- カタカナ語や連続する漢字の途中、1〜2文字だけの最終行を残さない。短い意味句は `.nw`、反復データは意味単位の行配列で境界を明示する。
- inline code は1コマンドを分割しない。複数コマンドが同じ行へ収まらない場合は、意味単位で行または列を分ける。
- `word-break: auto-phrase` は補助であり、完成判定では `Range#getBoundingClientRect()` による実レンダリング行と原寸画像を確認する。

## 5. Slide hierarchy

標準スライドは次の順序で読む。

1. **Heading:** 結論または問いを一文で示す。
2. **Visual model:** 図、比較、コード、手順で見出しを証明する。
3. **Takeaway:** `.tk` で判断基準や安全な次の一手を固定する。
4. **Speaker notes:** 前提、問いかけ、注意点、次ページへの接続を補う。

見出しを「Git の基本」のような名詞だけにせず、「fetch は確認、push は送信」のように、主張として書く。図は本文の飾りではなく、見出しを説明できなければ置かない。

## 6. Reusable patterns

既存 API を優先し、同じ目的のクラスを増やさない。

| Pattern | Purpose |
| --- | --- |
| `.cols`, `.cols-2`, `.cols-3` | 2列・3列比較 |
| `.stack`, `.row` | 連続する概念や判断のリスト |
| `.card` | 独立した短い概念。必要な場合だけ使う |
| `.flow`, `.flow-step`, `.flow-arrow` | 操作や状態遷移 |
| `.snapfig`, `.snap`, `.snaparrow` | commit のスナップショット |
| `.brfig`, `.brlane`, `.brhead` | branch と HEAD |
| `.uses`, `.use` | 「こんなとき / こうなる」の判断 |
| `.cmd` | 短いコマンド例と実行条件 |
| `.fig`, `.figwrap`, `.figcap` | Mermaid 図と説明 |
| `.pillars` | まとめの7項目 |
| `.tk` | 1枚の結論 |
| `.chip` | 短いコード語句 |
| `.ico`, `Ico.vue` | 補助アイコン |
| `.goal-bridge`, `.agenda-grid` | 対象者→成果、全体の目次 |
| `.sync-grid` | ahead / behind / diverged の3状態比較 |
| `.scenario-compare`, `.command-sequence` | 実例の前提図と安全な操作順 |
| `.source-list` | 公式資料への出口 |
| `Glossary.vue`, `.gterm` | 用語集への往復と元ページ復帰 |

### Cards

カードは、境界とグループ化が理解を助ける場合だけ使う。同じ寸法のアイコン付きカードをページごとに反復しない。カードの中にカードを入れない。強調は太い片側境界ではなく、全面の境界、背景、番号、アイコンで作る。

### Icons

- アイコンは `Ico.vue` に定義した共通のインライン SVG セットから使う。
- アイコンだけで概念を説明せず、近接するテキストを必ず置く。
- 装飾アイコンは `aria-hidden="true"` とする。
- 意味を持つアイコンは可視ラベルを優先し、必要ならアクセシブルな名前を与える。
- 絵文字を視覚システムとして追加しない。

### Diagrams

- ノード、線、ラベルの関係が一目で追える方向に配置する。
- Git グラフでは時間方向を一貫させ、現在位置を HEAD、付箋、強調色で示す。
- 破線、実線、色には文章ラベルも伴わせる。
- SVG のテキストは背景とのコントラストと縮小時の可読性を確認する。
- 「4つのエリア」「HEAD → branch → commit」「ahead / behind」のような基幹図は、補助図ではなくページの主役として十分な面積を与える。原寸980pxで主要ラベル12px未満を避け、contact sheetだけでなく個別ページでも読めることを確認する。

## 7. Deck structure

全36枚、次の学習順序を維持する。

1. **導入:** 免責、学習ゴール、目次
2. **地図:** 4つのエリア
3. **メンタルモデル:** commit、branch、HEAD
4. **同期:** clone、shallow clone、fetch、pull、push、fork、ahead / behind
5. **合流:** fast-forward、通常 merge、squash merge、rebase、squash後の安全なbranch整理
6. **実例:** 状態確認から push まで
7. **復旧:** stash、revert、reflog、conflict
8. **まとめ:** 判断軸、翌日の練習、公式資料
9. **付録:** クリック可能な用語集とclosing

章区切りには `layout: section` と `chapter` metadata を使う。ページ番号と章表示は `global-bottom.vue` が参照する。構成を変える場合、章表示、README、登壇者ノートも同じ変更で更新する。

### Numbered chapter dividers

- 数字を持つ章扉は `class: section chapter-slide` とし、章題・リードを左、装飾番号を右の専用領域へ分離する。
- `.section__chno` は `aria-hidden="true"` とし、章題、リード、eyebrow の矩形と交差させない。背景へ透かして重ねる表現も使わない。
- 全章扉を同じ条件で確認する。1枚だけ直して完了としない。
- closing は数字を持たないため、中央配置の意図的な例外とする。

## 8. Content safety

- コマンドの結果は前提条件と設定に左右されることを明示する。
- `clone` は初回のローカル複製、`fetch` は複製済みリポジトリの観測更新、fork はホスティングサービス上の別リポジトリとして区別する。
- shallow clone は履歴が限定される利点と制約、完全化する `git fetch --unshallow` を同時に示す。
- `fetch` で観測を更新してから ahead / behind を判断する。
- `pull` を「fetch + merge」とだけ定義しない。
- merge と rebase を好みで選ばせず、共有済みか、履歴を書き換えてよいかで判断する。
- squash merge はsource commit群の合計差分からtarget上へ新commitを作る方式とし、source SHAとsquash SHAが異なること、個別commitの粒度とauthor情報の一部がtarget履歴で畳まれることを同時に示す。
- 通常 mergeは個別commit追跡、squash mergeはPR単位の読みやすさという判断軸を示し、「常にsquashが正解」と一般化しない。
- squash後はsource tipがtargetの祖先にならない。`branch --merged <target>` はtargetから、`branch -d` は設定済みの追跡先（upstream branch）またはHEADからの到達可能性で判定するため、内容が反映済みでも未mergeと判断し得る。削除前にPR状態、open PR、worktreeのclean、tree差分、`git cherry`、必要時のpatch IDを確認する。
- `git cherry` の `-` は個別patchと同等なcommitがupstreamにある証拠だが、複数commitを1つへsquashした場合は `+` が残り得るため、単独の削除判定に使わない。
- `reset --hard`、強制 push、履歴削除は初心者の標準手順として置かない。
- conflict は失敗として脅さず、対象を確認し、内容を選び、add し、続行する手順として示す。
- 復旧可能性を断定しない。reflog にも保持期間と到達可能性の制約がある。

## 9. Speaker notes

全スライドに、本文の読み上げではない150〜350字の読者向け登壇者ノートを付ける。最低限、次のいずれかを含める。

- 受講者への問いかけ
- 図の読み順
- 技術的な前提や例外
- 誤解しやすい点
- 次ページへの接続
- 時間短縮時に省略できる説明

ノートは画面へ投影されない前提で、本文を成立させるための必須情報を隠さない。

Reader buildではノートを公開本文として使用する。秘密、個人情報、社内限定URL、公開前メモは置かない。必要な非公開ノートは、このリポジトリの `slides.md` とは別に管理する。`PRIVATE:`、`CONFIDENTIAL:`、`社内限定:` / `社内限定：` は文中の位置や直前の空白にかかわらず公開停止マーカーとして扱う。

## 10. Reader experience

### Role

- 投影スライドは、16:9の画面で短い結論と図を同時に理解するためのサーフェス。
- `/reader/` は、スマートフォン、検索、Ctrl+F、キーボード、印刷で一人ずつ読み進めるサーフェス。
- PDFは見た目固定の配布物であり、Readerのレスポンシブ本文や検索性を代替しない。

### Single source and build contract

- Readerは `slides.md` と実レンダリングからbuild時に生成し、手書きの複製本文を持たない。
- 読み物の主軸は、150〜350字でQA済みの公開登壇者ノートとする。
- 実DOMは、装飾を除いた見出し、外部出典、補助的な意味要素、投影サムネイルの抽出に限定する。ヒューリスティックなDOM本文抽出だけで説明を成立させない。
- スライド件数、ノート件数、サムネイル件数はparser結果から動的に決め、Reader実装へ固定値を書かない。
- `slides.md` のSHA-256をmanifestへ保存し、古いReader成果物をQAで検出する。

### Information architecture and readability

- 文書全体に `main` と `h1` を1つだけ置き、各スライドを `article` と `h2` で表す。
- 本文は16px以上、行高1.7以上、1行65〜75字相当を基準にする。
- 操作対象は44×44px以上とし、フォーカス表示を消さない。
- JavaScriptなしでも全スライド、補足、出典、サムネイル、アンカーが読める。JavaScriptは検索、結果件数、アンカー後のフォーカスを拡張するだけに使う。
- `/reader/` と `#slide-N` を物理HTML＋フラグメントで成立させ、SPA historyの404へ依存しない。

### Visual and output rules

- Gitオレンジ、濃紺、白、グラフ線のブランド骨格を共有するが、固定980px用のレイアウトクラスはReaderへ流用しない。
- 同寸カードの一覧にせず、章・スライドを余白、罫線、見出しで区切る。サムネイルは本文の代替ではなく、図と投影構成の参照として置く。
- 画像は縦横比と寸法を明示し、最初の1枚以外を遅延読込する。
- description、canonical、OG情報はプレーンテキストで生成し、Markdown見出しや引用符を漏らさない。
- 固定ヘッダーとモバイル目次の背景は不透明にし、背後を通過する本文や出典を透かさない。
- 投影スライドと同じ日本語改行規律をReaderにも適用する。特に表紙・章題・操作名は、320pxでも語中分割を避けつつ横overflowを起こさない。
- 印刷では操作UIを隠し、明るい背景、黒い本文、ページ単位のスライド区切りへ切り替える。

### Reader QA

- Pages base配下の `/reader/` がHTTP 200を返す。
- `slides.md`、manifest、HTML記事、公開ノート、サムネイルの件数とsource hashが一致する。
- 320px、390×844、desktopでoverflowと見出し改行を確認し、本文サイズ、44px操作対象、検索、アンカー、フォーカス、no-JS、外部リンク、reduced motion、printを検査する。

## 11. Interaction and motion

- Slidev 標準のキーボード操作、オーバービュー、発表者ビューを壊さない。
- クリックによる段階表示は、説明順を明確にする場合だけ使う。
- 初期状態で内容を不可視にする CSS アニメーションを使わない。
- レイアウトプロパティをアニメーションしない。
- すべてのアニメーションと transition は `prefers-reduced-motion` で即時または最小化する。
- 外部リンクには `target="_blank"` と `rel="noopener"` を付け、フォーカスを可視化する。
- `.gterm` はクリックだけでなく `Enter` / `Space` で用語集へ移動できる。移動先の定義へフォーカスし、戻ると呼び出し語へフォーカスを復元する。ブラウザの Back で用語集が再表示される履歴は残さない。

## 12. Accessibility

- `htmlAttrs.lang` は `ja` を維持する。
- 主情報を色だけに依存させない。
- 装飾画像の alt は空にし、同じ説明を重複して読み上げさせない。
- 意味のある画像は目的を説明する alt を持たせる。
- 文字、コード、図のラベルは縮小表示でも読めるサイズを保つ。
- focus-visible の輪郭を消さない。
- overflow、クリッピング、不自然な改行を全ページで検査する。レイアウトQAは特定クラスだけでなく可視の末端テキスト要素を走査し、章番号と本文の矩形交差、行頭・行末の助詞、述語分断、連続したカタカナ語・漢字の語中分割、inline code の途中改行、1〜2文字の孤立最終行を実レンダリングから検出する。
- PDF と PNG でも背景、リンク、コード、ページ順が保持されることを確認する。

## 13. Quality gates

### Automated

```bash
npm run qa
npm run build:pages
npm run qa:pages
npm run qa:reader
```

視覚変更では:

```bash
QA_SCREENSHOTS=1 npm run qa:layout
npm run export:png
```

### Changelog

- ルートの `CHANGELOG.md` は、commit一覧ではなく、閲覧・学習・発表で利用者が認識できる効果を1項目1メッセージで記録する。
- 先頭に `[Unreleased]` を置き、必要な `Highlights`、`Added`、`Changed`、`Fixed` だけを使う。空の分類は作らない。
- リリース見出しは `[vX.Y.Z] - YYYY-MM-DD`、日付はISO形式、versionは `package.json` と同期させる。
- リリース時は `[Unreleased]` の項目を新versionへ移し、compare linkの起点を新しいtagまたはcommitへ更新する。
- READMEの主要導線では変更履歴を示す絵文字を1つだけ許容する。CHANGELOG本文ではversion、分類、各項目へ絵文字を反復せず、平文見出しと簡潔な文章で走査性を作る。
- 利用者影響のない内部refactorやCI保守は記録せず、機能、教材内容、操作、公開導線、互換性の変更を同じ変更の `[Unreleased]` へ追記する。

### Visual review

最低限、次の代表ページを確認する。

- 表紙
- 学習ゴール
- 4つのエリア
- 目次
- コミットとブランチ
- clone / shallow clone / fork
- ahead / behind / diverged の3状態
- merge / rebase 比較
- squash merge のbefore / after、利点と損失、祖先判定の罠
- squash後のbranch / worktree整理に使う安全確認と確認問題
- 実例の前提図と6コマンド
- 復旧
- conflict
- 7項目のまとめ
- 公式資料
- 用語集の往復
- 数字付き章扉の全ページ
- Readerのdesktop、390×844、検索結果、印刷プレビュー

各ページで、主張が3秒で分かるか、読み順が自然か、投影時に文字が読めるか、余白が偏っていないかを確認する。

## 14. Change checklist

- [ ] `PRODUCT.md` の対象者と成果に合う
- [ ] 1枚1メッセージになっている
- [ ] Git の説明が正確で前提を省略していない
- [ ] 全ページに実用的な登壇者ノートがある
- [ ] 登壇者ノートに非公開情報がなく、Reader本文として成立する
- [ ] READMEはviewer-firstで、シリーズbanner→cover→公開CTA→操作→章→開発detailsの順になっている
- [ ] 目次、公式資料、用語集が本文と同期している
- [ ] 新しい見た目が既存 token / pattern で説明できる
- [ ] 色だけに意味を依存していない
- [ ] overflow、見切れ、不自然な改行がなく、数字付き章扉の本文と番号が重ならない
- [ ] キーボード、発表者ビュー、外部リンクが使える
- [ ] `npm run qa` が成功する
- [ ] `npm run build:pages` が成功する
- [ ] `npm run qa:pages` が成功する
- [ ] Readerの物理200、動的件数、no-JS本文、検索、モバイル、印刷が成功する
- [ ] 構成変更を README と章表示へ反映した
- [ ] 利用者影響のある変更を CHANGELOG の `[Unreleased]` へ記録した
