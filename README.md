# Git の「いま、どこ？」がわかるようになる話

Git をコマンド集ではなく、**4つのエリア**、**コミットはスナップショット**、**ブランチは付箋**という一貫した地図で学ぶ、日本語の Slidev プレゼンテーションです。

`add`、`commit`、`push` は使ったことがあっても、clone / shallow clone / fetch / pull / fork の違いは初めて確認する人を想定しています。ブランチ、HEAD、ahead / behind、merge、rebase に不安がある人が、現在地を確認し、安全な次の操作を説明できる状態を目指します。

<img src="./public/cover.jpg" alt="濃紺の背景に Git の分岐図と「Git の『いま、どこ？』がわかるようになる話」という表紙タイトル" width="100%">

<p align="center">
  <strong>公開URL: 公開準備中</strong><br>
  <code>https://himiyosh.github.io/JoJo-Git/</code>
</p>

## シリーズ

「情報強者までいかずとも、情報弱者にならないためのコンテンツ」シリーズの第2弾です。

| # | 資料 | ソース |
| --- | --- | --- |
| 01 | [AI Agent時代の「情報弱者にならないための」超入門](https://himiyosh.github.io/JoJo-AIAgent/) | [JoJo-AIAgent](https://github.com/himiyosh/JoJo-AIAgent) |
| 02 | Git の「いま、どこ？」がわかるようになる話（本資料・公開準備中） | [JoJo-Git](https://github.com/himiyosh/JoJo-Git) |

## スライド構成

全30枚、7章構成です。

| 範囲 | 章 | 持ち帰ること |
| --- | --- | --- |
| 1–3 | 導入 | 対象者、免責、学習ゴール |
| 4–6 | 01 · 地図 | 作業ツリー、ステージ、ローカル、リモート |
| 7–10 | 02 · メンタルモデル | commit、branch、HEAD、remote-tracking branch |
| 11–15 | 03 · 同期 | clone、shallow clone、fetch、pull、push、fork、ahead / behind |
| 16–20 | 04 · 合流 | fast-forward、merge、rebase の判断 |
| 21–22 | 05 · 実例 | 確認から反映までの安全な6コマンド |
| 23–26 | 06 · 復旧 | stash、revert、reflog、conflict、早見表 |
| 27–30 | 07 · まとめ | 7つの核、翌日の練習、参考リンク |

## クイックスタート

Node.js 20.19 以上の 20 系、または Node.js 22.12 以上と npm が必要です。

```bash
npm ci
npm run dev
```

表示された `http://localhost:3030/` をブラウザで開きます。自動でブラウザも開く場合は `npm run dev:open` を使います。

## コマンド

| コマンド | 用途 |
| --- | --- |
| `npm run dev` | ローカルの Slidev サーバーを起動 |
| `npm run dev:open` | サーバーを起動してブラウザを開く |
| `npm run qa` | 内容 QA と全スライドのレイアウト QA |
| `npm run qa:content` | 言語、登壇者ノート、リンク、重要表現を検査 |
| `npm run qa:layout` | 1960×1104 で全30枚をレンダリング検査 |
| `npm run qa:pages` | Pages build 後にサブパス遷移、deep reload、狭幅表示を検査 |
| `npm run build` | 通常の静的ビルド |
| `npm run build:pages` | GitHub Pages のサブパスを含むビルド |
| `npm run export:pdf` | `_qa/jojo-git-guide.pdf` を生成 |
| `npm run export:png` | `_qa/slides/` に全ページの PNG を生成 |

全ページの QA スクリーンショットが必要な場合:

```bash
QA_SCREENSHOTS=1 npm run qa:layout
```

画像は `_qa/screenshots/` に保存されます。`dist/`、`_qa/`、`.slidev/`、`node_modules/` は Git 管理対象外です。

## 発表する

スライド表示中の主な操作:

| 操作 | 方法 |
| --- | --- |
| 前後のスライドへ移動 | `←` / `→`、`Space` |
| オーバービュー | `O` |
| ページ番号で移動 | `G` を押して番号を入力 |
| 発表者ビュー | 公開URLの末尾に `presenter/` を付ける（例: `/JoJo-Git/presenter/`）、または操作バーの **Presenter Mode** |

発表者ビューでは `slides.md` の登壇者ノートを確認できます。実際の登壇前に、投影先の解像度で全ページ、コードの可読性、リンク、発表者ビュー、PDF の改ページを確認してください。

## 編集する

- 本文、frontmatter、登壇者ノート: `slides.md`
- デザインとレイアウト: `style.css`
- Git 図解と表紙図解: `slides.md` 内の HTML / SVG
- アイコン: `components/Ico.vue`
- JoJo ロゴ: `components/BrandLogo.vue`
- 著者情報: `components/AuthorBadge.vue`
- ページ番号と章表示: `global-bottom.vue`
- 製品判断: `PRODUCT.md`
- デザイン規約: `DESIGN.md`
- エージェント向け変更規約: `AGENTS.md`

各スライドは frontmatter の `---` で区切られ、その末尾に HTML コメント形式の登壇者ノートがあります。

```md
---
chapter: 03 · 同期
---

# fetch は確認、pull は統合、push は送信

<!--
ここには、本文を読み上げるだけではない補足、問いかけ、注意点を書く。
-->
```

変更後は最低限 `npm run qa` と `npm run build:pages` を実行してください。構成、色、文字サイズ、共通 CSS を変えた場合は、PNG または QA スクリーンショットで全30枚を目視確認します。

## 品質チェック

`scripts/qa-content.mjs` は Slidev parser を使い、次を検査します。

- 日本語の文書言語
- 全スライドの登壇者ノート
- 外部リンクの安全属性
- 使用アイコン名
- 危険または不正確になりやすい定型表現

`scripts/qa-layout.mjs` は Playwright Chromium で全ページを開き、次を検査します。

- スライド内の overflow
- キャンバス外へ出た要素
- 見出しの上余白
- ブラウザの console error / page error

`scripts/qa-pages.mjs` は Pages build を配信し、サブパス上の矢印移動、deep reload、asset failure、390px 幅での横 overflow を検査します。先に `npm run build:pages` を実行してください。

Pull Request と main 以外への push では `.github/workflows/ci.yml` が同じ QA、Pages build、production route 検査を実行します。

## 公開

`main` への push または手動実行で `.github/workflows/deploy.yml` が GitHub Pages 用にビルドし、公開します。リポジトリ設定の **Settings → Pages → Source** は **GitHub Actions** を選択してください。

サブパスはリポジトリ名から自動決定されるため、プロジェクト名を CSS やルーターへハードコードしません。

## ライセンス

本リポジトリは現在 `UNLICENSED` です。明示的な許諾なしに再配布・再利用できることを意味しません。外部リンク先の資料、フォント、Git ロゴには、それぞれの権利と利用条件が適用されます。
