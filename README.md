# 🌿 Git、こわくない —『付箋とスナップショット』で考える

**JoJo「情報強者までいかずとも、情報弱者にならないためのコンテンツ」シリーズ #02**

Git の基礎を「コマンドの丸暗記」ではなく **仕組み（メンタルモデル）** から
キャッチアップするための HTML プレゼンテーションです。
[Slidev](https://sli.dev/) で作られ、GitHub Pages で公開できます。

> 元ネタは [`himiyosh/git-notes` の Wiki](https://github.com/himiyosh/git-notes/wiki)。
> 「わかりづらい」状態だったものを、スライドとして作り直しました。

- 言語: 日本語（技術用語は英語併記）
- テーマ: ダーク・テック系（アクセント＝ **Git オレンジ** `#f05033` 〜 amber のグラデーション）
- 軸となるストーリー: **メンタルモデル先行** — 先に「ブランチ＝付箋 / コミット＝写真」を固め、その上に操作（fetch/push → ahead/behind → FF/merge/rebase）を積む

---

## 🚀 ローカルで動かす

必要環境: **Node.js 20 以上** / npm

```bash
# 依存関係をインストール
npm install

# 開発サーバー起動（http://localhost:3030 が開きます）
npm run dev
```

スライドの中身は **`slides.md`** を編集するだけ。保存すると即座に反映されます（ホットリロード）。

### その他のコマンド

```bash
npm run build     # 静的サイトを dist/ に生成
npm run export    # PDF などにエクスポート（要 playwright-chromium）
```

---

## 🌐 GitHub Pages で公開する

このリポジトリには `.github/workflows/deploy.yml`（自動デプロイ）が含まれています。

### 初回だけ必要な設定（リポジトリ管理者）

1. GitHub の **Settings → Pages** を開く
2. **Build and deployment → Source** を **「GitHub Actions」** に設定

### 公開の流れ

- `main` ブランチに push すると、Actions が自動でビルド＆デプロイします
- 手動実行も可能（**Actions** タブ → *Deploy Slidev to GitHub Pages* → **Run workflow**）
- 公開 URL: `https://<owner>.github.io/<repo>/`

> base パス（サブディレクトリ）はワークフロー内で **リポジトリ名を自動注入** しているため、
> リポジトリ名をコードに書く必要はありません。

---

## ✏️ カスタマイズ

| やりたいこと | 編集する場所 |
|---|---|
| スライドの内容 | `slides.md` |
| 配色・全体の見た目 | `style.css`（CSS 変数 `--brand-a` / `--brand-b` など） |
| ロゴ（JoJo＋ダイヤ印） | `components/BrandLogo.vue` |
| 執筆者の表示・アバター | `components/AuthorBadge.vue` ／ `public/author-avatar.jpg` を差し替え |
| ページ番号フッター | `global-bottom.vue` |

### 図表

- 図は [Mermaid](https://mermaid.js.org/)（` ```mermaid ` の `gitGraph` など）と、テキスト罫線図（` ```text `）で記述
- 4 エリアのパイプラインや手順は `style.css` のユーティリティクラス（`.flow` / `.card` / `.tl` / `.chip` など）で表現

---

## 📑 構成（章立て）

0. イントロ（ゴール・対象）
1. まず“地図”を持つ — Git の4つのエリア（Working Tree → Staging → Local → Remote）
2. 核となるメンタルモデル — コミット＝写真 / ブランチ＝付箋 / HEAD＝現在地
3. サーバーとのやりとり — fetch / pull / push ・ ahead / behind
4. ブランチを合流する — fast-forward / merge(3-way) / rebase / 使い分け
5. 実例で総復習 — behind by 3 → rebase → FF → push
6. 困ったとき＆早見表 — 用語集 / コマンド早見表
7. まとめ ＆ 次の一歩 — 7 つのメンタルモデル

---

## 🛠️ 技術スタック

[Slidev](https://sli.dev/) (`@slidev/cli`) · Vue 3 · UnoCSS · Mermaid · GitHub Actions

---

<sub>© JoJo シリーズ / himiyosh</sub>
