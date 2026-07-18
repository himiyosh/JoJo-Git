<a href="https://himiyosh.github.io/JoJo-Git/">
  <img src="./public/series-banner.jpg" alt="JoJo「情報強者までいかずとも、情報弱者にならないためのコンテンツ」シリーズ" width="100%">
</a>

# 🌿 Git、こわくない

> **JoJo「情報強者までいかずとも、情報弱者にならないためのコンテンツ」シリーズ #02**
> Git をコマンド集ではなく、**4つのエリア**、**コミットは写真**、**ブランチは付箋**という地図で学ぶ、日本語の Slidev プレゼンテーション。

<a href="https://himiyosh.github.io/JoJo-Git/">
  <img src="./public/cover.jpg" alt="濃紺の背景に Git の分岐図と「Git の『いま、どこ？』がわかるようになる話」という表紙タイトル" width="100%">
</a>

<p align="center">
  <a href="https://himiyosh.github.io/JoJo-Git/"><b>▶ スライドで見る</b></a>
  &nbsp;·&nbsp;
  <a href="https://himiyosh.github.io/JoJo-Git/reader/"><b>📖 スマホで読む（Reader）</b></a>
  &nbsp;·&nbsp;
  <a href="./CHANGELOG.md"><b>📝 変更履歴</b></a>
</p>

---

## ▶︎ プレゼンを見る

### 🔗 公開 URL

- **投影スライド:** <https://himiyosh.github.io/JoJo-Git/>
- **Reader:** <https://himiyosh.github.io/JoJo-Git/reader/>

インストール不要。ブラウザで開くだけで見られます。

- **プロジェクター / PC:** 16:9 のスライドで、図と短い結論を同時に確認
- **スマートフォン / 検索 / 印刷:** Reader で、補足を通常の文字サイズで読み進める
- **← →** キー、`Space`、または画面クリックでスライドを送る
- **`f`** で全画面 / **`o`** でスライド一覧
- 点線付きの Git 用語は、クリックまたは `Enter` / `Space` で用語集へ移動
- 発表者ビューは URL 末尾の `/presenter/`
- Reader は `slides.md`、投影時の実レンダリング、公開登壇者ノートからbuild時に生成され、本文を別ファイルへ二重入力しません
- **登壇者ノートは公開**されます。Reader の「補足」と検索対象に含まれます

---

## 📚 シリーズ

「**情報強者までいかずとも、情報弱者にならないためのコンテンツ**」──難しいテーマを、専門用語へ飛び込む前に **全体像から**つかむための入門プレゼン集です。

| # | タイトル | 見る | ソース |
|:--:|---|:--:|---|
| **#01** | 🎤 AIエージェント、いま何が起きている? | [**🔗 見る**](https://himiyosh.github.io/JoJo-AIAgent/) | [himiyosh/JoJo-AIAgent](https://github.com/himiyosh/JoJo-AIAgent) |
| **#02** | 🌿 Git、こわくない（このリポジトリ） | [**🔗 見る**](https://himiyosh.github.io/JoJo-Git/) | [himiyosh/JoJo-Git](https://github.com/himiyosh/JoJo-Git) |

---

## 🧭 この回で話すこと

`add`、`commit`、`push` は使ったことがあっても、clone / shallow clone / fetch / pull / fork の違いは初めて確認する人を想定しています。ブランチ、HEAD、ahead / behind、通常 merge、squash merge、rebase に不安がある人が、現在地を確認し、安全な次の操作を説明できる状態を目指します。

全36枚、7章＋付録です。

| 範囲 | 章 | 持ち帰ること |
| --- | --- | --- |
| 1–4 | 導入 | 対象者、免責、学習ゴール、全体の地図 |
| 5–7 | 01 · 地図 | Working Tree、Staging、Local、Remote |
| 8–11 | 02 · メンタルモデル | commit、branch、HEAD、detached HEAD |
| 12–16 | 03 · 同期 | clone、shallow clone、fetch、pull、push、fork、ahead / behind |
| 17–25 | 04 · 合流 | fast-forward、通常 merge、squash merge、rebase、安全なbranch整理 |
| 26–27 | 05 · 実例 | 前提図から確認・整列・共有まで |
| 28–31 | 06 · 復旧 | stash、revert、reflog、conflict、早見表 |
| 32–34 | 07 · まとめ | 7つの判断軸、翌日の練習、公式資料 |
| 35–36 | 付録・締め | 用語集、クロージング |

- 言語: **日本語**（技術用語は英語併記）
- 基準日: **2026年7月**
- スライド内の説明は意図的に単純化しています。重要な操作は対象リポジトリの運用ルールと公式資料を優先してください

---

## 🛠 開発・自分で公開する

<details>
<summary>ローカル起動、QA、成果物生成、GitHub Pages 公開の手順</summary>

### 必要環境

- Node.js 20.19 以上の 20 系、または Node.js 22.12 以上
- npm
- Playwright Chromium（レイアウト QA、PDF / PNG 出力）

```bash
npm ci
npm run dev
```

表示された `http://localhost:3030/` を開きます。自動でブラウザも開く場合は `npm run dev:open` を使います。

### コマンド

| コマンド | 用途 |
| --- | --- |
| `npm run dev` | ローカルの Slidev サーバーを起動 |
| `npm run dev:open` | サーバーを起動してブラウザを開く |
| `npm run qa` | 内容、build wrapper、全36枚のレイアウト QA |
| `npm run qa:content` | 構成、150〜350字ノート、リンク、用語、重要表現を検査 |
| `npm run qa:layout` | 1960×1104 で全36枚をレンダリング検査 |
| `npm run build` | 通常のデッキと正式Readerを同時生成 |
| `npm run build:pages` | GitHub Pages のサブパスを含むデッキとReaderを生成 |
| `npm run qa:reader` | Readerの物理200、内容同期、検索、モバイル、印刷、no-JSを検査 |
| `npm run qa:pages` | サブパス遷移、deep reload、用語集往復、Readerを成果物上で検査 |
| `npm run export:handout` | 検索可能な36ページ PDF を生成 |
| `npm run export:png` | `_qa/slides/` に全ページの PNG を生成 |

全ページの QA スクリーンショットが必要な場合:

```bash
QA_SCREENSHOTS=1 npm run qa:layout
QA_SCREENSHOTS=1 npm run qa:reader
```

画像は `_qa/screenshots/` と `_qa/reader/` に保存されます。`dist/`、`_qa/`、`.slidev/`、`node_modules/` は Git 管理対象外です。

### Copilotでスライドを作る

Copilotのカスタムエージェント選択で
[`JoJoSlideAgent`](./.github/agents/JoJoSlideAgent.agent.md) を選ぶと、
日本語でスライドの新規作成、読み取り専用の `audit`、構造から見直す
`redesign`、スクリーンショットやURLのdesign DNAを調べる `study` を
依頼できます。エージェントはproject-scoped
[`Hallmark`](./.github/skills/hallmark/SKILL.md) のanti-AI-slop規律を
スライド向けに翻訳し、既存のReader、PDF/export、アクセシビリティ、
QA契約を保ったまま実装まで進めます。

### 発表前チェック

1. `npm run qa`
2. `npm run build:pages`
3. `npm run qa:pages`
4. `/reader/` をdesktopとスマートフォン幅で開き、検索、章移動、印刷プレビューを確認
5. `npm run export:handout`
6. `npm run export:png`
7. 投影先で表紙、目次、4エリア、同期3状態、merge/rebase、実例、復旧、用語集、closing を目視
8. `/presenter/` で全ページの登壇者ノートとページ送りを確認

### さわる場所

| やりたいこと | 編集する場所 |
| --- | --- |
| スライド本文・frontmatter・登壇者ノート | `slides.md` |
| 配色・レイアウト・図のスタイル | `style.css` / `DESIGN.md` |
| Git 用語の定義 | `composables/glossary.ts` |
| 用語集 UI | `components/Glossary.vue` |
| ReaderのHTML / CSS / 検索 | `reader/template.mjs` / `reader/reader.css` / `reader/reader.js` |
| Reader生成・QA | `scripts/build-reader.mjs` / `scripts/qa-reader.mjs` |
| Copilotのスライド作成・監査 | `.github/agents/JoJoSlideAgent.agent.md` / `.github/skills/hallmark/` |
| アイコン | `components/Ico.vue` |
| ロゴ・著者情報 | `components/BrandLogo.vue` / `components/AuthorBadge.vue` |
| 章表示、進捗、用語集往復 | `global-bottom.vue` |
| 対象者・学習成果 | `PRODUCT.md` |
| 変更手順と完了条件 | `AGENTS.md` |

### GitHub Pages で公開する

`.github/workflows/deploy.yml` が `main` への push または手動実行で公開します。

1. **Settings → Pages → Build and deployment → Source** を **GitHub Actions** に設定
2. `main` に push
3. `https://<owner>.github.io/<repo>/` を確認

ワークフローはリポジトリ名から base path を動的に設定します。content/layout QA の後にデッキとReaderを同じ成果物へ生成し、Pages/Reader QA を通してから公開します。

</details>

---

## 規約

- 対象者と成果: [`PRODUCT.md`](./PRODUCT.md)
- デザインと教材構成: [`DESIGN.md`](./DESIGN.md)
- 変更・検証プロトコル: [`AGENTS.md`](./AGENTS.md)
- 利用者向け変更履歴: [`CHANGELOG.md`](./CHANGELOG.md)

## ライセンス

本リポジトリは現在 `UNLICENSED` です。明示的な許諾なしに再配布・再利用できることを意味しません。外部リンク先の資料、フォント、Git ロゴには、それぞれの権利と利用条件が適用されます。
