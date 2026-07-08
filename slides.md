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
  <div class="cover__art hero" aria-hidden="true">
    <svg viewBox="0 0 360 470" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gnode" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f9a13a"/>
          <stop offset="1" stop-color="#f0502f"/>
        </linearGradient>
        <filter id="gglow" x="-70%" y="-70%" width="240%" height="240%">
          <feGaussianBlur stdDeviation="6" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <path d="M250 45 L250 425" stroke="url(#gnode)" stroke-width="3" stroke-opacity=".26"/>
      <path d="M250 175 C210 205 120 205 120 238" stroke="url(#gnode)" stroke-width="3" stroke-opacity=".55"/>
      <path d="M120 238 L120 322" stroke="url(#gnode)" stroke-width="3" stroke-opacity=".55"/>
      <path d="M120 322 C120 358 210 408 250 408" stroke="url(#gnode)" stroke-width="3" stroke-opacity=".55"/>
      <circle cx="120" cy="238" r="10" fill="#0b0d15" stroke="url(#gnode)" stroke-width="3"/>
      <circle cx="120" cy="322" r="10" fill="#0b0d15" stroke="url(#gnode)" stroke-width="3"/>
      <circle cx="250" cy="58" r="11" fill="url(#gnode)" filter="url(#gglow)"/>
      <circle cx="250" cy="175" r="11" fill="url(#gnode)" filter="url(#gglow)"/>
      <circle cx="250" cy="408" r="15" fill="url(#gnode)" filter="url(#gglow)"/>
      <text x="274" y="63" fill="#8b93a7" font-family="'JetBrains Mono',monospace" font-size="14" font-weight="700">main</text>
      <text x="14" y="243" fill="#8b93a7" font-family="'JetBrains Mono',monospace" font-size="14" font-weight="700">feature</text>
    </svg>
  </div>
  <div class="cover__top">
    <BrandLogo size="md" />
    <span class="cover__num">#02 · GIT BASICS · AS OF 2026.07</span>
  </div>

  <div class="cover__series">
    <span class="tag">SERIES</span>
    <span class="cs-hang"><span class="grad">「情報強者までいかずとも、<br>情報弱者にならないためのコンテンツ」</span>シリーズ</span>
  </div>

  <h1 class="cover__title">Git、<br><span class="grad glow-a">こわくない</span></h1>
  <p class="cover__sub">〜 コマンドの丸暗記をやめて、仕組みで分かる 〜</p>

  <div class="cover__foot">
    <AuthorBadge />
    <span class="cover__url">himiyosh.github.io</span>
  </div>
</div>

<!--
JoJoシリーズ第2弾。git-notes の Wiki を作り直す。コマンドの丸暗記でなく「仕組み」で理解する回。
-->

---

# <span class="kome">※</span> 免責事項 <span class="grad">Disclaimer</span>

<div class="eyebrow">DISCLAIMER · 全シリーズ共通</div>

<div class="stack mt-6">

<div class="row accent-b">
<div class="row__head">
<span class="row__ico"><Ico name="warning"/></span>
<span class="row__title">誤りがある可能性</span>
</div>
<div class="row__body">

- <span class="nw">**かみ砕いた説明**</span>のため、正確さより**分かりやすさ**を優先しています
- 内容は <span class="nw">**2026年7月時点**</span> のスナップショットです（後日変わることも）

</div>
</div>

<div class="row accent">
<div class="row__head">
<span class="row__ico"><Ico name="search"/></span>
<span class="row__title">一次情報で確認を</span>
</div>
<div class="row__body">

- 重要な操作の前に、<span class="nw">**公式ドキュメント**</span>（git-scm.com）で確認を
- <span class="nw"><span class="warnmk">破壊的コマンド</span>（`reset --hard` 等）</span>は**手を動かす前に**裏取りを

</div>
</div>

</div>

<div class="tk concl">このシリーズは <strong>迷子にならないための地図</strong>。正確な現在地は <strong>一次情報</strong> で確かめてください。</div>

---

# このスライドのゴール <Ico name="target" class="h1ico"/>

<div class="eyebrow">INTRO · ねらいと対象</div>

<div class="stack mt-6">

<div class="row accent">
<div class="row__head">
<span class="row__ico"><Ico name="help"/></span>
<span class="row__title">こんな人向け</span>
</div>
<div class="row__body">

- `add` / `commit` / `push` は分かるが <span class="nw">**`rebase` で固まる**</span>
- `behind` / `detached HEAD` の表示に毎回ドキッとする
- 丸暗記でなく<strong>仕組み（なぜ動くか）</strong>で理解したい

</div>
</div>

<div class="row accent-b">
<div class="row__head">
<span class="row__ico"><Ico name="gift"/></span>
<span class="row__title">持ち帰れること</span>
</div>
<div class="row__body">

- Git の<strong>全体像（4つのエリア）</strong>という地図
- <span class="nw">「ブランチ＝付箋・コミット＝写真」</span>という一生モノの比喩
- **merge / rebase** の違いと安全な使い分け

</div>
</div>

</div>

<div class="tk concl">内部実装には踏み込みません。<strong>たとえ話と図</strong>で、ゆっくり進みます。</div>

---
layout: section
class: section
---

<div class="section__chno">01</div>

<div class="section__eyebrow eyebrow">CHAPTER 01</div>

# まず<span class="grad">“地図”</span>を持つ

<p class="section__lead">コマンドの前に「ファイルが、いま、どこにいるか」を押さえる。</p>

---

# Git の4つのエリア <Ico name="map" class="h1ico"/>

<div class="eyebrow">THE MAP</div>

<div class="flow mt-5">
  <div class="flow-step"><span class="k">Working Tree</span><span class="d">作業中のファイル</span></div>
  <div class="flow-arrow"><b>→</b><small>git add</small></div>
  <div class="flow-step"><span class="k">Staging</span><span class="d">次のコミットの予約</span></div>
  <div class="flow-arrow"><b>→</b><small>git commit</small></div>
  <div class="flow-step"><span class="k">Local Repo</span><span class="d">.git ／ 自分の履歴</span></div>
  <div class="flow-arrow"><b>→</b><small>git push</small></div>
  <div class="flow-step"><span class="k">Remote</span><span class="d">origin ／ 共有履歴</span></div>
</div>

<div class="mt-5">

| エリア | 意味 | 代表コマンド |
|---|---|---|
| Working Tree | いま編集しているファイル | （エディタで編集） |
| Staging (index) | 次のコミットに含める変更の「予約」 | `git add` |
| Local Repo | 自分の PC の履歴 | `git commit` |
| Remote Repo | サーバー上の共有履歴（`origin`） | `git push` / `git fetch` |

</div>

<div class="tk concl">コマンドは、この <strong>“引っ越し”</strong> を指示しているだけ。</div>

---

# 用語が多いだけ。核は2つ <Ico name="bulb" class="h1ico"/>

<div class="cols cols-2 mt-5">

<div class="card warn">

### <Ico name="warning"/> よくある誤解
- コマンドを **丸暗記** しないといけない
- ブランチ ＝ **フォルダのコピー**
- 一度の操作で **壊してしまい** そう

</div>

<div class="card good">

### <Ico name="check"/> 実は…
- **用語が多いだけ**。やることは単純
- 核は **2つの比喩** で 8 割わかる
- 仕組みが分かれば <span class="nw">**もう怖くない**</span>

</div>

</div>

<div class="cols cols-2 mt-6">
  <div class="card accent text-center"><Ico name="camera" size="30" /><div class="grad" style="font-weight:800;margin-top:.3rem">コミット ＝ スナップショット</div></div>
  <div class="card accent text-center"><Ico name="bookmark" size="30" /><div class="grad" style="font-weight:800;margin-top:.3rem">ブランチ ＝ 付箋</div></div>
</div>

<div class="tk concl">この <strong>2つ</strong> を、次の章で先に固めます。</div>

---
layout: section
class: section
---

<div class="section__chno">02</div>

<div class="section__eyebrow eyebrow">CHAPTER 02</div>

# 核となる<span class="grad">メンタルモデル</span>

<p class="section__lead">ここだけ先に腹落ちさせる。あとは全部、この応用。</p>

---

# コミット ＝ スナップショット <Ico name="camera" class="h1ico"/>

<div class="eyebrow">MODEL 1</div>

<div class="cols cols-2 mt-5">

<div>

変更の <span class="nw">**「写真」**</span>。各コミットに <strong>固有 ID</strong>（`7680301` のようなハッシュ）が付きます。

- 差分でなく「その時点の **全体像**」を記録
- 一度撮った写真は **変わらない**（履歴は積み上がる）

<div class="note mt-4"><Ico name="bulb"/> たとえ ＝ ゲームの <strong>セーブポイント</strong></div>

<div class="cmd mt-4"><span class="cmd__lbl">例</span><code>git commit -m "ログイン機能を追加"</code></div>

</div>

<div>

<div class="figwrap">

<div class="snapfig">
  <div class="snap"><div class="snap__frame"><i></i><i></i><i></i></div><div class="snap__id">7a1c</div></div>
  <div class="snaparrow">→</div>
  <div class="snap"><div class="snap__frame"><i></i><i></i><i></i></div><div class="snap__id">3f9d</div></div>
  <div class="snaparrow">→</div>
  <div class="snap is-latest"><div class="snap__badge">最新</div><div class="snap__frame"><i></i><i></i><i></i></div><div class="snap__id">7680301</div></div>
</div>

<div class="figcap">各コミット＝その瞬間の<strong>全体像</strong>を丸ごと写した<span class="nw">“写真”</span>。差分ではなく、撮るたびに<strong>積み上がる</strong>。</div>

</div>

</div>

</div>

<div class="tk concl">コミットは消えない。だから <strong>安心して積める</strong>。</div>

---

# ブランチ ＝ 付箋（ポインタ）<Ico name="bookmark" class="h1ico"/>

<div class="eyebrow">MODEL 2</div>

<div class="cols cols-2 mt-5">

<div>

ブランチは **フォルダのコピーではありません**。<span class="nw">**コミットを指す軽い付箋**</span>です。

- 新しいコミットで、付箋は **自動で前に進む**
- `HEAD` ＝「**いま自分がいる場所**」の矢印

<div class="note mt-4"><Ico name="bulb"/> たとえ ＝ 本に挟む <strong>付箋</strong>。動かすのは付箋だけ</div>

<div class="cmd mt-4"><span class="cmd__lbl">例</span><code>git switch -c feature</code><span class="cmd__cap">付箋を1枚足して移動</span></div>

</div>

<div>

<div class="figwrap">

<div class="brfig">
  <div class="brlane">
    <div class="cdot">A</div>
    <div class="cedge"></div>
    <div class="cdot">B</div>
    <div class="cedge"></div>
    <div class="cdot">C<div class="tag"><span class="tag__k">main</span></div></div>
    <div class="cedge is-ghost"></div>
    <div class="cdot is-ghost">D<div class="tag is-ghost"><span class="tag__k">main</span></div></div>
  </div>
  <div class="brhead">いま <span class="chip">main</span> の <strong>C</strong> にいる。だから <span class="chip k-head">HEAD</span> ＝ <strong>C</strong></div>
</div>

<div class="figcap"><span class="chip k-head">HEAD</span> は正確には <strong>main を通して</strong> C を指す（HEAD→main→C）。新しく <strong>D</strong> を作ると <strong>main</strong>（と HEAD）が <strong>D</strong> へ動く＝<span class="nw">動くのは付箋だけ</span>で、A・B・C はそのまま。</div>

</div>

</div>

</div>

<div class="tk concl">ブランチ作成は <strong>一瞬</strong>。付箋を1枚足すだけだから。</div>

---

# 基本用語を“地図”に置く <Ico name="compass" class="h1ico"/>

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

<div class="tk concl">この <strong>5語</strong> が地図の“地名”。以降は、この上を動くだけ。</div>

<div class="nextcue">ここまでは <strong>自分の PC の中</strong> の話。次は <span class="go">サーバー（origin）との関係</span> ── fetch / push と「遅れ・先行」へ。</div>

---
layout: section
class: section
---

<div class="section__chno">03</div>

<div class="section__eyebrow eyebrow">CHAPTER 03</div>

# サーバーとの<span class="grad">やりとり</span>

<p class="section__lead">自分の PC（local）と サーバー（origin）の関係を整理する。</p>

---

# clone / fetch / pull / push <Ico name="swap" class="h1ico"/>

<div class="eyebrow">SYNC</div>

<div class="lead mt-3">初回だけ <code>git clone</code> ＝ <span class="nw">リポジトリを<strong>丸ごと複製</strong></span>（履歴も作業ファイルも <code>origin</code> 設定も）。<span class="nw">2 回目以降の取得が <code>git fetch</code></span>。</div>

<div class="stack gap-sm mt-3">

<div class="row accent rowline">
<div class="row__head"><span class="row__ico"><Ico name="download"/></span><span class="row__title">git fetch</span></div>
<div class="row__body">取得 <strong>するだけ</strong>（手元は変えない） <span class="nw">＝ ポストを見るだけ</span></div>
</div>

<div class="row accent rowline">
<div class="row__head"><span class="row__ico"><Ico name="layers"/></span><span class="row__title">git pull</span></div>
<div class="row__body"><span class="nw"><code>git fetch</code> ＋ 合流</span> <span class="nw">＝ 取ってきて机に広げる</span></div>
</div>

<div class="row accent-b rowline">
<div class="row__head"><span class="row__ico"><Ico name="upload"/></span><span class="row__title">git push</span></div>
<div class="row__body">自分のコミットを <strong>送る</strong> <span class="nw">＝ ポストに投函</span></div>
</div>

</div>

<div class="tk concl"><Ico name="bulb"/> <code>git fetch</code> は安全。まず取って <strong>状況を見てから</strong>動くのが定石。</div>

---

# ahead / behind（先行・遅れ）<Ico name="warning" class="h1ico"/>

<div class="eyebrow">つまずきポイント</div>

<div class="lead mt-3"><code>Your branch is behind 'origin/main' by 3 commits</code> ── <code>git status</code> でよく見る、あの状態です。</div>

<div class="fig">

```mermaid
%%{init:{'gitGraph':{'mainBranchName':'origin/main'}}}%%
gitGraph
  commit id:"a05"
  branch local
  checkout origin/main
  commit id:"92b"
  commit id:"5c2"
  commit id:"c18"
```

</div>

<div class="cols cols-3 mt-4">
  <div class="card accent"><span class="k">behind（遅れ）</span><p>未取得あり → <strong>pull</strong></p></div>
  <div class="card accent"><span class="k">ahead（先行）</span><p>未送信あり → <strong>push</strong></p></div>
  <div class="card accent"><span class="k">diverged（乖離）</span><p>双方に独自 → <strong>merge</strong></p></div>
</div>

<div class="tk concl">怖がらず、<strong>「いま、どこ?」</strong>を <code>git status</code> で見ればいい。</div>

---
layout: section
class: section
---

<div class="section__chno">04</div>

<div class="section__eyebrow eyebrow">CHAPTER 04</div>

# ブランチを<span class="grad">合流</span>する

<p class="section__lead">behind / diverged を解消する 2 つの道 —— merge と rebase。</p>

---

# fast-forward ＝ 付箋を滑らせるだけ <Ico name="branch" class="h1ico"/>

<div class="eyebrow">MERGE · 分岐なし</div>

<div class="cols cols-2 mt-4">

<div>

**分岐していない**ときのマージ。新コミットを作らず、<span class="nw">付箋を**前に滑らせるだけ**</span>。

- <Ico name="check"/> 履歴が **一直線**（きれい）
- <Ico name="check"/> 自分が相手の真上にあるときだけ

<div class="uses mt-3">
  <div class="use is-when"><span class="use__k">こんなとき</span><span class="use__b">分岐しておらず、自分が相手の<strong>真上</strong>にいる</span></div>
  <div class="use is-then"><span class="use__k">こうなる</span><span class="use__b">付箋が前へ滑るだけ。<strong>新コミットは増えない</strong></span></div>
</div>

<div class="cmd mt-3"><span class="cmd__lbl">例</span><code>git merge --ff-only main</code></div>

</div>

<div>

<div class="fig">

```mermaid
%%{init:{'gitGraph':{'mainBranchName':'main'}}}%%
gitGraph
  commit id:"A"
  commit id:"B" tag:"main"
  commit id:"C" tag:"fix"
```

</div>

</div>

</div>

<div class="tk concl">分岐していなければ、合流は <strong>付箋移動</strong> で済む。</div>

---

# merge ＝ 合流点で2本を1つに <Ico name="merge" class="h1ico"/>

<div class="eyebrow">MERGE · 分岐あり</div>

<div class="cols cols-2 mt-4">

<div>

**両方が分岐**しているときの合流。合流点に、2つの親を持つ <span class="nw">**マージコミット M**</span> が生まれます（図の右端）。

- <Ico name="check"/> いつ・何を合流したか **履歴に残る**
- <Ico name="warning"/> <span class="nw">**マージコミット**が増えて</span> **複雑**になりがち

<div class="uses mt-3">
  <div class="use is-when"><span class="use__k">こんなとき</span><span class="use__b">複数人が<strong>それぞれ分岐</strong>して進めた後の合流</span></div>
  <div class="use is-then"><span class="use__k">こうなる</span><span class="use__b">合流点に <strong>M</strong> ができ、両方の履歴が<strong>残る</strong></span></div>
</div>

<div class="cmd mt-3"><span class="cmd__lbl">例</span><code>git merge feature</code></div>

</div>

<div>

```mermaid
gitGraph
   commit id: "A"
   commit id: "B"
   branch feature
   checkout feature
   commit id: "C"
   checkout main
   commit id: "E"
   merge feature id: "M"
```

</div>

</div>

<div class="tk concl">共同作業の合流は <strong>merge</strong> が安全。記録が残る。</div>

---

# rebase ＝ 土台を置き直す <Ico name="rebase" class="h1ico"/>

<div class="eyebrow">REBASE</div>

<div class="cols cols-2 mt-4">

<div>

コミットを <span class="nw">**別の土台に置き直す**</span>操作。歴史を一直線に保ちます。

<div class="uses mt-3">
  <div class="use is-when"><span class="use__k">こんなとき</span><span class="use__b"><strong>自分専用</strong>ブランチを最新に追従させたい</span></div>
  <div class="use is-then"><span class="use__k">こうなる</span><span class="use__b">自分のコミットが最新の<strong>上に積み直り</strong>、履歴は一直線</span></div>
</div>

<div class="cmd mt-3"><span class="cmd__lbl">例</span><code>git rebase main</code></div>

<div class="note mt-3"><Ico name="warning"/> <strong>ID が変わる</strong>（<code>8abd985</code>→<code>7680301</code>）。同じ中身でも別物＝「歴史を書き換える」</div>

</div>

<div>

<div class="fig">

```mermaid
%%{init:{'gitGraph':{'mainBranchName':'main'}}}%%
gitGraph
  commit id:"土台"
  commit id:"最新"
  branch fix
  commit id:"7680301"
```

</div>

</div>

</div>

<div class="tk concl">＝ 積み木を <strong>別の土台に積み直す</strong>。中身は同じ、足元が変わる。</div>

---

# merge vs rebase：黄金ルール <Ico name="scales" class="h1ico"/>

<div class="eyebrow">GOLDEN RULE</div>

<div class="mt-4">

| | merge | rebase |
|---|---|---|
| 履歴の形 | **分岐＆合流** | **一直線** |
| コミット ID | 変わらない | **変わる** |
| 共有済みブランチ | 安全 | 危険 |
| 向く場面 | 共同作業の合流 | <span class="nw">自分専用</span>を最新追従 |

</div>

<div class="tk concl"><Ico name="bulb"/> <span class="mk">まだ push していない</span>ブランチだけ rebase。共有後は merge。</div>

---
layout: section
class: section
---

<div class="section__chno">05</div>

<div class="section__eyebrow eyebrow">CHAPTER 05</div>

# 実例で<span class="grad">総復習</span>

<p class="section__lead">behind by 3 を rebase → FF → push で解消した実話。</p>

---

# 一連の流れ（4 ステップ）<Ico name="terminal" class="h1ico"/>

<div class="eyebrow">WALKTHROUGH</div>

<div class="mt-3">状況：local <code>main</code> が 3 コミット遅れ ＋ 自分の修正 1 個。</div>

<div class="flow mt-4">
  <div class="flow-step"><span class="k">① 出発点</span><span class="d">3つ遅れ＋修正</span></div>
  <div class="flow-arrow"><b>→</b><small>rebase</small></div>
  <div class="flow-step"><span class="k">② 置き直し</span><span class="d">最新の上へ</span></div>
  <div class="flow-arrow"><b>→</b><small>ff-only</small></div>
  <div class="flow-step"><span class="k">③ FF</span><span class="d">付箋を滑らせ</span></div>
  <div class="flow-arrow"><b>→</b><small>push</small></div>
  <div class="flow-step"><span class="k">④ 反映</span><span class="d">サーバーへ</span></div>
</div>

```bash
git rebase origin/main    # ② 私のコミットを最新の上に置き直す
git merge --ff-only fix    # ③ main の付箋を滑らせる
git push origin main       # ④ 一直線のままサーバーへ
```

<div class="tk concl">マージコミットなしの <strong>きれいな一直線</strong> で反映完了。</div>

---
layout: section
class: section
---

<div class="section__chno">06</div>

<div class="section__eyebrow eyebrow">CHAPTER 06</div>

# 困ったとき ＆ <span class="grad">早見表</span>

<p class="section__lead">「あ、やばい」を「あ、これね」に変える。</p>

---

# 困ったときの用語集 <Ico name="conflict" class="h1ico"/>

<div class="eyebrow">RESCUE</div>

<div class="mt-4">

| 用語 | 意味 | 対処 |
|---|---|---|
| **detached HEAD** | 特定コミットを直接指す状態 | `git switch -c 新` で救出 |
| **conflict** | 同じ箇所を両方変更 | 手で直し `git add` → 続行 |
| **stash** | 作業中の変更を一時退避 | `stash` / `stash pop` |
| **reset --soft** | 位置だけ戻す（変更は残る） | やり直し（安全） |
| **reset --hard** | 変更ごと戻す（破壊的） | 取り消せない・慎重に |
| **HEAD~1** | 1つ前のコミット | `HEAD~2` は2つ前 |

</div>

<div class="tk concl">名前を知れば、半分は解決。<strong>慌てない</strong>。</div>

---

# よく使うコマンド早見表 <Ico name="terminal" class="h1ico"/>

<div class="eyebrow">CHEATSHEET</div>

<div class="cols cols-2 mt-4">

<div>

| コマンド | 何をする |
|---|---|
| `git status` | いまの状態・ahead/behind |
| `git branch` | 今いるブランチ |
| `git fetch` | 最新を取得（影響なし） |
| `git log --oneline` | 履歴を1行ずつ |
| `git log A..B` | A になく B にある差 |

</div>

<div>

| コマンド | 何をする |
|---|---|
| `git merge-base A B` | 共通祖先 |
| `git checkout -b 新` | 作って移動 |
| `git rebase main` | 上に置き直す |
| `git merge --ff-only` | FF だけ許可 |
| `git push origin main` | サーバーへ |

</div>

</div>

<div class="tk concl">困ったら <code>git status</code>。<strong>「いま、どこ?」</strong>に戻る。</div>

---
layout: section
class: section
---

<div class="section__chno">07</div>

<div class="section__eyebrow eyebrow">CHAPTER 07</div>

# まとめ ＆ <span class="grad">次の一歩</span>

<p class="section__lead">核をおさらいして、明日から動ける形に。</p>

---

# これだけ覚える：7つの核 <Ico name="check" class="h1ico"/>

<div class="eyebrow">RECAP</div>

<div class="pillars mt-4">
  <div class="pillar"><span class="pillar__k">commit</span><span class="pillar__d">写真（固有ID）。一度撮れば<strong>消えない</strong></span></div>
  <div class="pillar"><span class="pillar__k">branch</span><span class="pillar__d">写真を指す<strong>付箋</strong>。作成は一瞬</span></div>
  <div class="pillar"><span class="pillar__k">HEAD</span><span class="pillar__d">いまの<strong>現在地</strong></span></div>
  <div class="pillar"><span class="pillar__k">fast-forward</span><span class="pillar__d">付箋を<strong>滑らせるだけ</strong>（分岐なし）</span></div>
  <div class="pillar"><span class="pillar__k">merge</span><span class="pillar__d">分岐を合流。<strong>記録が残る</strong></span></div>
  <div class="pillar"><span class="pillar__k">rebase</span><span class="pillar__d"><strong>一直線</strong>に置き直す（ID は変わる）</span></div>
  <div class="pillar"><span class="pillar__k">fetch / push</span><span class="pillar__d">fetch は安全 ／ <strong>push 前だけ</strong> rebase</span></div>
</div>

<div class="tk concl">この核で <code>behind</code>・<code>FF</code>・<code>rebase</code> の会話は、ほぼ読める。</div>

---

# 次の一歩 & 迷子にならないために <Ico name="rocket" class="h1ico"/>

<div class="cols cols-2 mt-4">

<div class="card accent">

### <Ico name="rocket"/> まず試すなら
- ブランチを1つ切り `git log --oneline` で履歴を眺める
- `git fetch` → `git status` で安全に状況把握
- 自分用ブランチで `rebase` を **1回体験**

</div>

<div class="card accent">

### <Ico name="book"/> キャッチアップ
- 一次情報：<a class="doc" href="https://git-scm.com" target="_blank">git-scm.com</a>（公式 Book）
- 迷ったら「**いま、どこ?**」（`status`/`HEAD`）
- 英語のエラーも **読んでみる**

</div>

</div>

<div class="tk concl">全部覚えなくていい。<strong>地図</strong>さえあれば迷子にならない ── それが「情報弱者にならない」。</div>

---
layout: center
class: section
---

<div class="closing-in flex flex-col items-center text-center">

<BrandLogo size="lg" />

<div class="mt-6" style="font-size: 1.8rem; font-weight: 900">
ありがとうございました <Ico name="thumbsup" class="h1ico"/>
</div>

<div class="cover__series is-1line mt-4" style="justify-content:center">
  <span class="tag">SERIES</span>
  <span class="cs-nowrap">「情報強者までいかずとも、情報弱者にならないためのコンテンツ」シリーズ #02</span>
</div>

<div class="mt-8">
  <AuthorBadge />
</div>

</div>
