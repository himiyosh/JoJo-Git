---
theme: default
title: Git、こわくない
titleTemplate: '%s — JoJo'
info: |
  ## 情報強者までいかずとも、情報弱者にならないためのコンテンツ シリーズ #02
  Git 基礎入門 —『付箋とスナップショット』で考える — by himiyosh
colorSchema: dark
fonts:
  sans: Noto Sans JP
  mono: JetBrains Mono
  weights: '400,500,700,800,900'
highlighter: shiki
lineNumbers: false
transition: slide-left
mdc: true
drawings:
  persist: false
---

<div class="cover">
  <div class="cover__top">
    <BrandLogo size="md" />
    <span class="cover__num">#02 · GIT BASICS</span>
  </div>

  <div class="cover__series">
    <span class="tag">SERIES</span>
    <span><span class="grad">「情報強者までいかずとも、情報弱者にならないためのコンテンツ」</span>シリーズ</span>
  </div>

  <h1 class="cover__title">Git、<br><span class="grad glow-a">こわくない</span></h1>
  <p class="cover__sub">〜 『付箋とスナップショット』で考える、Git の地図 〜</p>

  <div class="cover__chips chip-row">
    <span class="chip">Working Tree <span class="arrow">→</span> Staging <span class="arrow">→</span> Local <span class="arrow">→</span> Remote</span>
    <span class="chip chip-now">迷ったら「いま、どこ?」</span>
  </div>

  <div class="cover__foot">
    <AuthorBadge />
    <span class="cover__url">himiyosh.github.io</span>
  </div>
</div>

<!--
JoJoシリーズ第2弾。git-notes の Wiki を作り直す。コマンドの丸暗記でなく「仕組み」で理解する回。
-->

---

# このスライドのゴール <span class="grad">🎯</span>

<div class="eyebrow">INTRO · ねらいと対象</div>

<div class="cols cols-2 mt-6">

<div class="card accent">

### 🙋 こんな人向け
- `git` を雰囲気で使っている。`add` / `commit` / `push` は分かるが **`rebase` で固まる**
- `behind` / `detached HEAD` などのメッセージに毎回ドキッとする
- 丸暗記でなく、**仕組み（なぜ動くか）** で理解したい

</div>

<div class="card">

### 🎁 持ち帰れること
- Git の **全体像（4つのエリア）** という地図
- 「**ブランチ = 付箋・コミット = 写真**」という一生使える比喩
- **merge / rebase** の違いと「安全な使い分け」

</div>

</div>

<div class="mt-6 lead">
Git の内部実装には踏み込みません。<strong>たとえ話と図</strong>で、ゆっくり進みます。
</div>

---
layout: section
class: section
---

<div class="section__eyebrow eyebrow">CHAPTER 01</div>

# まず<span class="grad">“地図”</span>を持つ

<p class="section__lead">コマンドの前に「ファイルが、いま、どこにいるか」を押さえる。</p>

---

# Git の4つのエリア

<div class="eyebrow">THE MAP</div>

<div class="flow mt-5">
  <div class="flow-step"><span class="k">Working Tree</span><span class="d">作業中のファイル</span></div>
  <div class="flow-arrow"><b>→</b><small>git add</small></div>
  <div class="flow-step"><span class="k">Staging</span><span class="d">次のコミットの予約</span></div>
  <div class="flow-arrow"><b>→</b><small>git commit</small></div>
  <div class="flow-step"><span class="k">Local Repo</span><span class="d">.git ／ 自分の履歴</span></div>
  <div class="flow-arrow"><b>→</b><small>git push</small></div>
  <div class="flow-step accent"><span class="k">Remote Repo</span><span class="d">origin ／ 共有履歴</span></div>
</div>

<div class="mt-5">

| エリア | 意味 | 代表コマンド |
|---|---|---|
| Working Tree | いま編集しているファイル | （エディタで編集） |
| Staging (index) | 次のコミットに含める変更の「予約」 | `git add` |
| Local Repo | 自分の PC の履歴 | `git commit` |
| Remote Repo | サーバー上の共有履歴（`origin`） | `git push` / `git fetch` |

</div>

<div class="mt-4 lead">コマンドは、この <strong>“引っ越し”</strong> を指示しているだけ。</div>

---

# なぜ Git は難しく感じる?

<div class="cols cols-2 mt-5">

<div class="card warn">

### ❌ よくある誤解
- コマンドを **丸暗記** しないといけない
- ブランチ ＝ **フォルダのコピー**
- rebase は **黒魔術** で危険そう

</div>

<div class="card good">

### ✅ 実は…
- **用語が多いだけ**。やっていることは単純
- 核は **たった2つの比喩** で 8 割わかる
- 仕組みが分かれば rebase も **こわくない**

</div>

</div>

<div class="cols cols-2 mt-6">
  <div class="card accent text-center">
    <div style="font-size:1.9rem">📸</div>
    <div class="grad" style="font-weight:800;font-size:1.05rem">コミット ＝ スナップショット</div>
  </div>
  <div class="card accent text-center">
    <div style="font-size:1.9rem">🔖</div>
    <div class="grad" style="font-weight:800;font-size:1.05rem">ブランチ ＝ 付箋</div>
  </div>
</div>

<div class="mt-5 text-center lead">この <strong>2つ</strong> を、次の章で先に固めます。</div>

---
layout: section
class: section
---

<div class="section__eyebrow eyebrow">CHAPTER 02</div>

# 核となる<span class="grad">メンタルモデル</span>

<p class="section__lead">ここだけ先に腹落ちさせる。あとは全部、この応用。</p>

---

# コミット ＝ スナップショット <span class="grad">📸</span>

<div class="eyebrow">MODEL 1</div>

<div class="cols cols-2 mt-5">

<div>

変更の <strong>「写真」</strong>。各コミットに <strong>固有 ID</strong>（`7680301` のようなハッシュ）が付きます。

- 差分ではなく「その時点の **全体像**」を記録
- 一度撮った写真は **変わらない**（履歴は積み上がるだけ）

<div class="mt-3 muted">＝ ゲームの <strong>セーブポイント</strong></div>

</div>

<div>

```text
  A ───── B ───── ● C
(最初)          (最新コミット)
  │       │        │
7a1c..  3f9d..   7680301   ← 固有ID
```

</div>

</div>

---

# ブランチ ＝ 付箋（ポインタ）<span class="grad">🔖</span>

<div class="eyebrow">MODEL 2</div>

<div class="cols cols-2 mt-5">

<div>

ブランチは **フォルダのコピーではありません**。<br>
**コミットを指す、軽い付箋** です。

- 新しいコミットをすると、付箋が **自動で前に進む**
- `HEAD` ＝「**いま自分がいる場所**」を指す矢印

<div class="mt-3 muted">＝ 本に挟む <strong>付箋</strong>。ページ（コミット）は動かさず、付箋（ブランチ）を動かす</div>

</div>

<div>

```text
            main ←(HEAD)
              │
   A ──── B ──● C
 (古い)        (新しい)
```

</div>

</div>

---

# 基本用語を“地図”に置く

<div class="eyebrow">VOCABULARY</div>

<div class="mt-5">

| 用語 | ひとことで | 補足 |
|---|---|---|
| **commit** | 変更のスナップショット | 固有ハッシュ ID が付く |
| **branch** | コミットを指す付箋 | 実体は「どのコミットを指すか」だけ |
| **HEAD** | いまの現在地 | 通常は現在のブランチを指す |
| **origin** | リモートの標準的な呼び名 | `origin/main` ＝ サーバーの main |
| **merge-base** | 2 ブランチの共通祖先 | 「どこで枝分かれしたか」 |

</div>

<div class="mt-5 lead">この <strong>5語</strong> が地図の“地名”。以降は、この上を動くだけ。</div>

---
layout: section
class: section
---

<div class="section__eyebrow eyebrow">CHAPTER 03</div>

# サーバーとの<span class="grad">やりとり</span>

<p class="section__lead">自分の PC（local）と サーバー（origin）の関係を整理する。</p>

---

# fetch / pull / push

<div class="eyebrow">SYNC</div>

<div class="mt-4">

```text
           fetch（取ってくるだけ・作業に影響しない）
 origin ───────────────────────────▶ origin/main（手元の「写し」）

           pull = fetch ＋ merge（取ってきて、自分のブランチに合流まで）

           push（自分のコミットを送る）
 local main ────────────────────────▶ origin/main
```

</div>

<div class="mt-3">

| コマンド | やること | たとえ |
|---|---|---|
| `git fetch` | 取得 **するだけ**（手元は変えない） | ポストを見るだけ |
| `git pull` | `fetch` ＋ 自分のブランチに **合流** | 取ってきて机に広げる |
| `git push` | 自分のコミットを **送る** | ポストに投函 |

</div>

<blockquote class="mt-4">💡 <code>git fetch</code> は安全（作業に影響なし）。まず fetch して状況を見てから動くのが定石。</blockquote>

---

# ahead / behind（先行・遅れ）

<div class="eyebrow">⚠ つまずきポイント</div>

<div class="lead mt-3"><code>Your branch is behind 'origin/main' by 3 commits</code> … のやつ。</div>

<div class="mt-4">

```text
                 a058279        c184b1f
                    │              │
origin/main:  ...●──●──●──●──●     ← サーバーは 3 つ先に進んでいる
                    │
local main:   ...●──●               ← 手元の main は 3 つ「遅れ (behind)」
```

</div>

<div class="cols cols-3 mt-4">
  <div class="card"><span class="k">behind（遅れ）</span><div class="mt-1">サーバーに未取得コミット → <strong>pull</strong> で追いつく</div></div>
  <div class="card"><span class="k">ahead（先行）</span><div class="mt-1">自分に未送信コミット → <strong>push</strong> で送る</div></div>
  <div class="card accent"><span class="k">diverged（乖離）</span><div class="mt-1">双方に独自コミット → <strong>merge / rebase</strong>（次章）</div></div>
</div>

---
layout: section
class: section
---

<div class="section__eyebrow eyebrow">CHAPTER 04</div>

# ブランチを<span class="grad">合流</span>する

<p class="section__lead">behind / diverged を解消する 2 つの道 —— merge と rebase。</p>

---

# fast-forward（FF）— 付箋を滑らせるだけ

<div class="eyebrow">MERGE · 分岐なし</div>

<div class="cols cols-2 mt-4">

<div>

**分岐していない** ときのマージ。<br>
新しいマージコミットを作らず、ブランチの付箋を **前に滑らせるだけ**。

- ✅ 履歴が **一直線** になる（きれい）
- ✅ 「自分が相手の真上にある」ときだけ可能
- `--ff-only` で **意図しないマージを防ぐ**

</div>

<div>

```text
【Before】
 ●──●──●        ← origin/main
          \
           ●    ← 私のコミット

【After】git merge --ff-only
 ●──●──●──●     ← 付箋を滑らせて一直線！
```

</div>

</div>

---

# merge（3-way）— ◆ マージコミット

<div class="eyebrow">MERGE · 分岐あり</div>

<div class="cols cols-2 mt-4">

<div>

**両方が分岐** しているときのマージ。<br>
2 つの親を持つ **マージコミット ◆** が作られます。

- ⭕ いつ・どのブランチを合流したか **履歴に残る**
- ⚠️ マージコミットが増えて **履歴が複雑** になりがち

</div>

<div>

```mermaid
gitGraph
   commit id: "A"
   commit id: "B"
   branch feature
   checkout feature
   commit id: "C"
   commit id: "D"
   checkout main
   commit id: "E"
   merge feature id: "M"
```

</div>

</div>

---

# rebase — コミットを別の土台に置き直す

<div class="eyebrow">REBASE</div>

<div class="cols cols-2 mt-4">

<div>

コミットを **「別の土台の上に置き直す」** 操作。歴史を一直線に保つために使います。

<blockquote>⚠️ <strong>重要</strong>：rebase すると <strong>コミット ID が変わる</strong>（<code>8abd985 → 7680301</code>）。中身が同じでも「別の土台＝別物」として作り直されるため。</blockquote>

<div class="mt-2 muted">＝ 積み木を <strong>別の土台に積み直す</strong></div>

</div>

<div>

```text
【Before】私のコミットは古い土台の上
 ●──●            ← 古い main
     \
      ● 8abd985  ← 私のコミット

【After】git rebase origin/main
 ●──●──●──●      ← 最新 origin/main
           \
            ● 7680301  ← ID が変わり置き直し
```

</div>

</div>

---

# merge vs rebase 使い分け

<div class="eyebrow">GOLDEN RULE</div>

<div class="mt-4">

| | merge | rebase |
|---|---|---|
| 履歴の形 | 分岐＆合流が残る（◆） | **一直線** になる |
| コミット ID | 変わらない | **変わる**（作り直し） |
| 共有済みブランチ | ✅ 安全 | ⚠️ 危険 |
| 向いている場面 | 共同作業の合流 | **自分専用ブランチ** を最新追従 |

</div>

<blockquote class="mt-5">🔑 <strong>黄金ルール</strong>：「<strong>まだ push していない／自分しか使っていないブランチ</strong>」だけ rebase する。<br>共有済み（push 済み）のブランチを rebase すると、相手の履歴と食い違って事故になります。</blockquote>

---
layout: section
class: section
---

<div class="section__eyebrow eyebrow">CHAPTER 05</div>

# 実例で<span class="grad">総復習</span>

<p class="section__lead">behind by 3 を rebase → FF → push で解消した実話。</p>

---

# 一連の流れ（4 ステップ）

<div class="eyebrow">WALKTHROUGH</div>

<div class="mt-3">状況：local <code>main</code> が <code>origin/main</code> より 3 コミット遅れ。そこに自分の修正 1 個。</div>

<div class="flow mt-4">
  <div class="flow-step"><span class="k">① 出発点</span><span class="d">main が3つ遅れ＋自分の修正</span></div>
  <div class="flow-arrow"><b>→</b><small>rebase</small></div>
  <div class="flow-step"><span class="k">② 置き直し</span><span class="d">最新の上へ（ID変わる）</span></div>
  <div class="flow-arrow"><b>→</b><small>merge --ff-only</small></div>
  <div class="flow-step"><span class="k">③ FF</span><span class="d">付箋を滑らせる</span></div>
  <div class="flow-arrow"><b>→</b><small>push</small></div>
  <div class="flow-step accent"><span class="k">④ 反映</span><span class="d">サーバーへ送信</span></div>
</div>

<div class="mt-4">

```text
② git rebase origin/main   私のコミットを最新の上に置き直す
③ git merge --ff-only      main の付箋を 7680301 まで滑らせる
④ git push origin main     一直線のままサーバーへ
```

</div>

<div class="mt-3 lead">結果：マージコミットを作らず、<span class="grad" style="font-weight:700">きれいな一直線</span> で反映できました。</div>

---
layout: section
class: section
---

<div class="section__eyebrow eyebrow">CHAPTER 06</div>

# 困ったとき ＆ <span class="grad">早見表</span>

<p class="section__lead">「あ、やばい」を「あ、これね」に変える。</p>

---

# 困ったときの用語集

<div class="eyebrow">RESCUE</div>

<div class="mt-4">

| 用語 | 意味 | 対処 |
|---|---|---|
| **detached HEAD** | ブランチでなく特定コミットを直接指す状態 | `git switch -c 新ブランチ` で救出 |
| **conflict（衝突）** | 同じ箇所を両方が変更して合流できない | 手で直して `git add` → 続行 |
| **stash** | 作業中の変更を一時退避する棚 | `git stash` 退避 / `git stash pop` 復帰 |
| **reset --soft** | コミット位置だけ戻す（変更は残す） | やり直しに使う（安全） |
| **reset --hard** | ⚠️ 変更ごと完全に戻す（破壊的） | 取り消せないので慎重に |
| **HEAD~1** | 「1 つ前のコミット」 | `HEAD~2` なら 2 つ前 |

</div>

---

# よく使うコマンド早見表

<div class="eyebrow">CHEATSHEET</div>

<div class="cols cols-2 mt-4">

<div>

| コマンド | 何をする |
|---|---|
| `git status` | いまの状態（変更・ahead/behind） |
| `git branch --show-current` | 今いるブランチ名 |
| `git fetch origin main` | サーバーの最新を取得（影響なし） |
| `git log --oneline -5` | 直近 5 コミットを 1 行で |
| `git log --oneline A..B` | A になく B にあるコミット |

</div>

<div>

| コマンド | 何をする |
|---|---|
| `git merge-base A B` | A と B の共通祖先 |
| `git checkout -b 新` | ブランチを作って移動 |
| `git rebase origin/main` | 最新 main の上に置き直す |
| `git merge --ff-only 〜` | FF だけ許可（安全） |
| `git push origin main` | main をサーバーへ |

</div>

</div>

<blockquote class="mt-4">困ったら <code>git status</code> で「<strong>いま、どこ?</strong>」を確認。</blockquote>

---
layout: section
class: section
---

<div class="section__eyebrow eyebrow">CHAPTER 07</div>

# まとめ ＆ <span class="grad">次の一歩</span>

---

# 7つのメンタルモデル（これだけ覚える）

<div class="eyebrow">RECAP</div>

<div class="cols cols-2 mt-4">

<div class="card">

1. **コミット** = 写真（固有 ID）
2. **ブランチ** = 写真を指す付箋
3. **HEAD** = 現在地
4. **fast-forward** = 付箋を滑らせるだけ

</div>

<div class="card">

5. **merge** = 2 本を合流（◆ が増える）
6. **rebase** = 土台を置き直す（ID 変わる・push 前だけ）
7. **fetch** 安全 / **push** 送信 / **pull** = fetch + merge

</div>

</div>

<div class="mt-5 text-center lead">この 7 つで <code>behind/ahead</code>・<code>FF</code>・<code>rebase</code> の会話は、ほぼ読める。</div>

---

# 次の一歩 & 情報弱者にならないために

<div class="cols cols-2 mt-4">

<div class="card accent">

### 🚀 まず試すなら
- ブランチを 1 つ切って `git log --oneline` で履歴を眺める
- `git fetch` してから `git status`（安全に状況把握）
- 自分用ブランチで `git rebase` を **1 回体験** してみる

</div>

<div class="card">

### 📚 キャッチアップのコツ
- 迷ったら「**いま、どこ?**」（`status` / `HEAD`）
- 英語のエラーメッセージも **読んでみる**
- 内部実装より、まず **比喩** で全体像を

</div>

</div>

<blockquote class="mt-6">
全部のコマンドを覚えなくていい。<strong>地図（4エリア＋付箋＋写真）</strong> さえ持っていれば、新しい操作も迷子になりません。<br>
—— それが「情報弱者にならない」ということ。
</blockquote>

---
layout: center
class: section
---

<div class="flex flex-col items-center text-center">

<BrandLogo size="lg" />

<div class="mt-6" style="font-size: 1.8rem; font-weight: 900">
ありがとうございました <span class="grad">🙌</span>
</div>

<div class="cover__series mt-4" style="justify-content:center">
  <span class="tag">SERIES</span>
  <span>「情報強者までいかずとも、情報弱者にならないためのコンテンツ」シリーズ #02</span>
</div>

<div class="mt-8">
  <AuthorBadge />
</div>

</div>
