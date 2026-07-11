---
theme: default
title: Git、こわくない
titleTemplate: '%s — JoJo'
info: |
  ## 情報強者までいかずとも、情報弱者にならないためのコンテンツ シリーズ #02
  Git 基礎入門 —『付箋とスナップショット』で考える — by himiyosh
colorSchema: dark
htmlAttrs:
  lang: ja
aspectRatio: 16/9
canvasWidth: 980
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
JoJo シリーズ第2弾です。今日はコマンドを覚える回ではなく、Git の中で何が動くのかを「地図」と「付箋」で理解します。
最後には behind や rebase という表示を見ても、現在地と次の一手を自分で説明できる状態を目指します。
-->

---

# <span class="kome">※</span> 免責事項 <span class="grad">Disclaimer</span>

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

<!--
この資料は初心者向けに意図的に単純化しています。実務で破壊的な操作を行う前には、対象リポジトリの運用ルールと公式ドキュメントを確認してください。
-->

---

# 「いま、どこ？」を説明できるようになる <Ico name="target" class="h1ico"/>

<div class="stack mt-6">

<div class="row accent">
<div class="row__head">
<span class="row__ico"><Ico name="help"/></span>
<span class="row__title">こんな人向け</span>
</div>
<div class="row__body">

- `add` / `commit` / `push` は使うが、<span class="nw">**clone / fetch / fork の違いは曖昧**</span>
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

<!--
対象は add・commit・push を使ったことはあるものの、表示の意味に不安がある人です。今日のゴールは暗記ではなく、状態を見て安全な選択肢を説明できることです。
-->

---
layout: section
class: section
chapter: "01 · 地図"
---

<div class="section__chno">01</div>

<div class="section__eyebrow eyebrow">CHAPTER 01</div>

# まず<span class="grad">“地図”</span>を持つ

<p class="section__lead">コマンドの前に「ファイルが、いま、どこにいるか」を押さえる。</p>

<!--
最初の章では、Git を四つの置き場所として捉えます。ここで現在地の地図を持つと、以降のコマンドがすべて「どこからどこへ動かすか」に見えてきます。
-->

---

# 4つのエリアで現在地が分かる <Ico name="map" class="h1ico"/>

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
| Remote Repo | ネットワーク上の共有リポジトリ | `git push` / `git fetch` |

</div>

<div class="tk concl">コマンドは、この <strong>“引っ越し”</strong> を指示しているだけ。</div>

<!--
Working Tree、Staging、Local、Remote の順に指しながら、add・commit・push が境界を越える操作だと説明します。fetch は Remote の情報を Local 側へ取り込む操作で、作業ファイルを直接書き換えません。
-->

---

# 覚える核は「写真」と「付箋」の2つ <Ico name="bulb" class="h1ico"/>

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

<!--
Git が難しく見える主因は、操作よりも用語の多さです。コミットを写真、ブランチを付箋として捉えれば、残りの用語はこの二つの関係として整理できます。
-->

---
layout: section
class: section
chapter: "02 · メンタルモデル"
---

<div class="section__chno">02</div>

<div class="section__eyebrow eyebrow">CHAPTER 02</div>

# 核となる<span class="grad">メンタルモデル</span>

<p class="section__lead">ここだけ先に腹落ちさせる。あとは全部、この応用。</p>

<!--
この章はデッキの中心です。コミットとブランチの違いを先に腹落ちさせ、HEAD や merge はその応用として扱います。
-->

---

# コミットは履歴のスナップショット <Ico name="camera" class="h1ico"/>

<div class="cols cols-2 mt-5">

<div>

変更の <span class="nw">**「写真」**</span>。各コミットに <strong>固有 ID</strong>（`7680301` のようなハッシュ）が付きます。

- 差分でなく「その時点の **全体像**」を記録
- 作成済みコミットの内容は **変わらない**（修正は新しいコミットとして積む）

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

<div class="tk concl">作業中の変更より、<strong>コミットした状態は戻しやすい</strong>。</div>

<!--
Git は各コミットに、その時点の追跡対象ファイルの状態を記録します。履歴を書き換える操作は参照先を作り直しますが、通常の作業では修正を新しいコミットとして積み上げます。
-->

---

# ブランチはコミットを指す付箋 <Ico name="bookmark" class="h1ico"/>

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

<!--
ブランチはファイル一式のコピーではなく、コミットを指す軽い参照です。HEAD は通常そのブランチを指し、コミットするとブランチの付箋が新しいコミットへ進みます。
-->

---

# 5語でGitの地図が読める <Ico name="compass" class="h1ico"/>

<div class="mt-5">

| 用語 | ひとことで | 補足 |
|---|---|---|
| **commit** | 変更のスナップショット | 固有ハッシュ ID が付く |
| **branch** | コミットを指す付箋 | 実体は「どのコミットを指すか」だけ |
| **HEAD** | いまの現在地 | 通常は現在のブランチを指す |
| **origin / origin/main** | 共有先の別名 / その追跡情報 | `fetch` が手元の `origin/main` を更新 |
| **merge-base** | 2 ブランチの共通祖先 | 「どこで枝分かれしたか」 |

</div>

<div class="tk concl">この <strong>5語</strong> が地図の“地名”。以降は、この上を動くだけ。</div>

<div class="nextcue">ここまでは <strong>自分の PC の中</strong> の話。次は <span class="go">サーバー（origin）との関係</span> ── fetch / push と「遅れ・先行」へ。</div>

<!--
origin は共有先リポジトリにつける慣例的な名前です。origin/main はサーバーそのものではなく、最後に取得した main の状態を手元で覚えている remote-tracking branch だと区別します。
-->

---
layout: section
class: section
chapter: "03 · 同期"
---

<div class="section__chno">03</div>

<div class="section__eyebrow eyebrow">CHAPTER 03</div>

# サーバーとの<span class="grad">やりとり</span>

<p class="section__lead">自分の PC（local）と サーバー（origin）の関係を整理する。</p>

<!--
ここからはローカルと共有先の同期を扱います。先に fetch と push の方向を整理してから、ahead・behind の表示を読めるようにします。
-->

---

# cloneは「最初の複製」、shallowは「浅い複製」 <Ico name="download" class="h1ico"/>

<div class="lead mt-3">まだ手元にリポジトリがないとき、サーバーから<strong>最初のローカル複製</strong>を作るのが <code>clone</code>。</div>

<div class="cols cols-2 mt-4">

<div class="card accent">

### 通常の clone

<div class="cmd"><span class="cmd__lbl">初回</span><code>git clone &lt;URL&gt;</code></div>

- 通常の履歴を取得
- 共有先を <code>origin</code> として設定
- デフォルトブランチを作業ツリーへ展開

</div>

<div class="card">

### shallow clone（浅い複製）

<div class="cmd"><span class="cmd__lbl">軽量</span><code>git clone --depth 1 &lt;URL&gt;</code></div>

- デフォルトブランチの最新ファイル一式を得る
- 過去履歴は「深さ 1」に限定

<div class="cmd mt-3"><span class="cmd__lbl">完全化</span><code>git fetch --unshallow</code></div>

</div>

</div>

<div class="tk concl">履歴を調べるなら<strong>通常 clone</strong>。一時的な確認や CI で軽く始めるなら <strong>shallow clone</strong>。</div>

<!--
clone は新しいディレクトリとローカルリポジトリを作り、通常は履歴を取得し、共有先を origin として登録し、デフォルトブランチを作業ツリーへ checkout します。depth 1 は先端のファイルを得る代わりに過去履歴を限定します。後から履歴調査が必要になれば、完全な共有元に対して unshallow で通常の履歴へ戻せます。
-->

---

# fetchは確認、pullは統合、pushは送信 <Ico name="swap" class="h1ico"/>

<div class="lead mt-3">すでに clone 済みなら、<strong>取得だけ</strong>か、<strong>現在の作業へ統合する</strong>かを分けて考える。</div>

<div class="stack gap-sm mt-3">

<div class="row accent rowline">
<div class="row__head"><span class="row__ico"><Ico name="download"/></span><span class="row__title">git fetch</span></div>
<div class="row__body">共有先の履歴と remote-tracking branch を<strong>取得するだけ</strong>。作業ツリーへ統合しない</div>
</div>

<div class="row accent rowline">
<div class="row__head"><span class="row__ico"><Ico name="layers"/></span><span class="row__title">git pull</span></div>
<div class="row__body">概ね <code>git fetch</code> ＋ <strong>merge / rebase で統合</strong>。設定により挙動が変わる</div>
</div>

<div class="row accent-b rowline">
<div class="row__head"><span class="row__ico"><Ico name="upload"/></span><span class="row__title">git push</span></div>
<div class="row__body">自分のコミットを <strong>送る</strong> <span class="nw">＝ ポストに投函</span></div>
</div>

</div>

<div class="tk concl"><Ico name="bulb"/> 迷ったら <code>fetch</code> で<strong>観測だけ更新</strong>し、差を見てから統合する。</div>

<!--
fetch は共有先の履歴と remote-tracking branch を更新しますが、現在のブランチや作業ファイルへは統合しません。pull は fetch 後に設定された方針で merge または rebase まで進めます。乖離時に方針が未設定だと選択を求めることもあるため、学習中は fetch 後に状況を分けて見る流れを勧めます。
-->

---

# forkはサーバー上の「自分用コピー」 <Ico name="cloud" class="h1ico"/>

<div class="lead mt-3">fork は Git コマンドではなく、GitHub や Azure DevOps で<strong>元リポジトリとは別のコピー</strong>を作る機能。</div>

<div class="flow mt-4">
  <div class="flow-step"><span class="k">元リポジトリ</span><span class="d">upstream ／ サーバー</span></div>
  <div class="flow-arrow"><b>→</b><small>Fork ボタン</small></div>
  <div class="flow-step accent"><span class="k">自分の fork</span><span class="d">origin ／ サーバー</span></div>
  <div class="flow-arrow"><b>→</b><small>git clone</small></div>
  <div class="flow-step"><span class="k">手元</span><span class="d">local ／ 作業する</span></div>
</div>

<div class="cols cols-2 mt-4">

<div>
  <div class="cmd"><span class="cmd__lbl">取得</span><code>git clone &lt;自分の fork URL&gt;</code></div>
  <div class="cmd mt-3"><span class="cmd__lbl">元を登録</span><code>git remote add upstream &lt;元 URL&gt;</code></div>
</div>

<div class="uses">
  <div class="use is-when"><span class="use__k">初回</span><span class="use__b">直接参加する共有先なら <strong>clone</strong></span></div>
  <div class="use is-when"><span class="use__k">続き</span><span class="use__b">すでに手元にあるなら <strong>fetch</strong></span></div>
  <div class="use is-then"><span class="use__k">独立</span><span class="use__b">自分側で開発し元へ PR するなら <strong>fork → clone</strong></span></div>
</div>

</div>

<div class="tk concl">fork は<strong>サーバー側の自分用コピー</strong>。作業するには、その fork をさらに手元へ <code>clone</code> する。</div>

<!--
fork は GitHub や Azure DevOps などのホスティングサービスが作るサーバー側の別リポジトリです。自分の fork を clone すると origin は自分側を指します。元リポジトリは慣例的に upstream という名前で追加し、変更は自分側へ push してから元へ Pull Request を送ります。単に元リポジトリを手元へ置くだけなら fork は不要です。
-->

---

# ahead / behindは同期の差分 <Ico name="warning" class="h1ico"/>

<div class="lead mt-3"><code>git fetch</code> 後の <code>git status</code> で、手元と追跡ブランチ（通常 <code>origin/main</code>）の差を読みます。</div>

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
  <div class="card accent"><span class="k">behind（遅れ）</span><p>共有側に差 → <strong>確認して統合</strong></p></div>
  <div class="card accent"><span class="k">ahead（先行）</span><p>手元に差 → <strong>確認して push</strong></p></div>
  <div class="card accent"><span class="k">diverged（乖離）</span><p>双方に差 → <strong>merge / rebase</strong></p></div>
</div>

<div class="tk concl"><code>fetch</code> → <code>status</code> / <code>log</code> で、<strong>差を見てから</strong>選ぶ。</div>

<!--
ahead と behind は良し悪しではなく、二つの参照間にあるコミット数の差です。fetch で比較対象を新しくしてから status や log で中身を確認し、統合・送信のどちらかを選びます。
-->

---
layout: section
class: section
chapter: "04 · 合流"
---

<div class="section__chno">04</div>

<div class="section__eyebrow eyebrow">CHAPTER 04</div>

# ブランチを<span class="grad">合流</span>する

<p class="section__lead">behind / diverged を解消する 2 つの道 —— merge と rebase。</p>

<!--
分岐した履歴を再び一つにする方法を扱います。fast-forward、merge、rebase の順で、履歴に何が起きるかを図で比べます。
-->

---

# 分岐がなければfast-forward <Ico name="branch" class="h1ico"/>

<div class="cols cols-2 mt-4">

<div>

**分岐していない**ときのマージ。新コミットを作らず、<span class="nw">付箋を**前に滑らせるだけ**</span>。

- <Ico name="check"/> 履歴が **一直線**（きれい）
- <Ico name="check"/> 相手が自分より一直線に先にいるときだけ

<div class="uses mt-3">
  <div class="use is-when"><span class="use__k">こんなとき</span><span class="use__b">相手（fix）が自分（main）の<strong>先</strong>にいる</span></div>
  <div class="use is-then"><span class="use__k">こうなる</span><span class="use__b">付箋が前へ滑るだけ。<strong>新コミットは増えない</strong></span></div>
</div>

<div class="cmd mt-3"><span class="cmd__lbl">例</span><code>git merge --ff-only fix</code><span class="cmd__cap">main 上で実行</span></div>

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

<!--
現在の main が fix の祖先なら、main の参照を fix まで進めるだけで合流できます。--ff-only は分岐していた場合に勝手なマージコミットを作らず停止する、意図確認のオプションです。
-->

---

# mergeは合流の記録を残す <Ico name="merge" class="h1ico"/>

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

<div class="tk concl">共有済みの履歴は、<strong>mergeなら書き換えずに合流</strong>できる。</div>

<!--
双方に独自コミットがある場合、merge は二つの親を持つコミットを作ります。共有済みコミットの ID を変えず、いつ合流したかを履歴に残せるのが利点です。
-->

---

# rebaseは土台を置き直す <Ico name="rebase" class="h1ico"/>

<div class="cols cols-2 mt-4">

<div>

コミットを <span class="nw">**別の土台に置き直す**</span>操作。歴史を一直線に保ちます。

<div class="uses mt-3">
  <div class="use is-when"><span class="use__k">こんなとき</span><span class="use__b"><strong>自分専用</strong>ブランチを最新に追従させたい</span></div>
  <div class="use is-then"><span class="use__k">こうなる</span><span class="use__b">自分のコミットが最新の<strong>上に積み直り</strong>、履歴は一直線</span></div>
</div>

<div class="cmd mt-3"><span class="cmd__lbl">例</span><code>git rebase main</code></div>

<div class="note mt-3"><Ico name="warning"/> <strong>ID が変わる</strong>（<code>8abd985</code>→<code>7680301</code>）。<br>新しい土台で変更を再適用した、別のスナップショット。</div>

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

<div class="tk concl">＝ 変更を <strong>別の土台へ再適用</strong>する。新しいスナップショットと ID になる。</div>

<!--
rebase は自分のコミットを新しい土台の上で作り直し、一直線の履歴にします。コミット ID が変わるため、他の人が参照している共有済み履歴には原則使わないと強調します。
-->

---

# 共有後はmerge、共有前はrebase <Ico name="scales" class="h1ico"/>

<div class="mt-4">

| | merge | rebase |
|---|---|---|
| 履歴の形 | **分岐＆合流** | **一直線** |
| コミット ID | 変わらない | **変わる** |
| 共有済みコミット | **書き換えない** | 原則避ける |
| 向く場面 | 共同作業の合流 | <span class="nw">未共有の自分用</span>を最新追従 |

</div>

<div class="tk concl"><Ico name="bulb"/> <span class="mk">自分だけの未共有コミット</span>は rebase、共有済みなら merge。</div>

<!--
判断軸はブランチ名ではなく、そのコミットを他の人がすでに参照しているかです。未共有の自分の履歴なら rebase、共有済みなら merge を基本ルールにします。
-->

---
layout: section
class: section
chapter: "05 · 実例"
---

<div class="section__chno">05</div>

<div class="section__eyebrow eyebrow">CHAPTER 05</div>

# 実例で<span class="grad">総復習</span>

<p class="section__lead">behind by 3 を rebase → FF → push で解消した実話。</p>

<!--
ここまでの概念を、一つの具体的な操作列へつなげます。各コマンドを暗記するのでなく、確認・整列・共有という目的ごとに追います。
-->

---

# 確認から反映まで6コマンド <Ico name="terminal" class="h1ico"/>

<div class="mt-3">状況：<code>fix</code> 上に自分の修正 1 個。local <code>main</code> は共有側より 3 コミット遅れ。</div>

<div class="flow mt-4">
  <div class="flow-step"><span class="k">① 確認</span><span class="d">status → fetch</span></div>
  <div class="flow-arrow"><b>→</b><small>差を見る</small></div>
  <div class="flow-step"><span class="k">② 整列</span><span class="d">rebase → FF</span></div>
  <div class="flow-arrow"><b>→</b><small>一直線</small></div>
  <div class="flow-step"><span class="k">③ 共有</span><span class="d">push</span></div>
</div>

```bash
git status                 # ① fix 上・作業ツリーが clean か確認
git fetch origin           # ② 手元の origin/main を更新
git rebase origin/main     # ③ fix のコミットを最新の上へ
git switch main            # ④ main に戻る
git merge --ff-only fix    # ⑤ main の付箋を fix まで進める
git push origin main       # ⑥ 一直線の履歴を共有
```

<div class="mt-2"><strong>①で dirty なら続行しない：</strong> commit するか <code>git stash push -u</code> で退避し、clean にしてから②へ。</div>

<div class="tk concl">マージコミットなしの <strong>きれいな一直線</strong> で反映完了。</div>

<!--
最初に status でブランチと未保存変更を確認し、fetch で比較対象を更新します。dirty のままなら rebase は開始せず、作業がまとまっていれば commit、未完なら stash へ退避します。fix を origin/main 上へ積み直した後、main を fast-forward して push する流れです。
-->

---
layout: section
class: section
chapter: "06 · 復旧"
---

<div class="section__chno">06</div>

<div class="section__eyebrow eyebrow">CHAPTER 06</div>

# 困ったとき ＆ <span class="grad">早見表</span>

<p class="section__lead">「あ、やばい」を「あ、これね」に変える。</p>

<!--
トラブル時は、すぐに消す操作をせず現在地を確認します。退避、取り消し、救出、コンフリクト解消の順で、安全側の選択肢を増やします。
-->

---

# 消す前に、退避・取り消し・救出 <Ico name="conflict" class="h1ico"/>

<div class="stack gap-sm mt-4">

<div class="row accent rowline">
<div class="row__head"><span class="row__ico"><Ico name="search"/></span><span class="row__title">まず確認</span></div>
<div class="row__body"><code>git status</code> と <code>git log --oneline --graph --all</code></div>
</div>

<div class="row accent rowline">
<div class="row__head"><span class="row__ico"><Ico name="layers"/></span><span class="row__title">作業を退避</span></div>
<div class="row__body"><code>git stash push -u</code> <span class="muted">（未追跡ファイルも含める）</span></div>
</div>

<div class="row accent rowline">
<div class="row__head"><span class="row__ico"><Ico name="rebase"/></span><span class="row__title">共有後を取り消す</span></div>
<div class="row__body"><code>git revert &lt;commit&gt;</code> <span class="muted">（逆向きの新コミットを作る）</span></div>
</div>

<div class="row accent-b rowline">
<div class="row__head"><span class="row__ico"><Ico name="branch"/></span><span class="row__title">履歴から救出</span></div>
<div class="row__body"><code>git reflog</code> → <code>git switch -c rescue &lt;commit&gt;</code></div>
</div>

</div>

<div class="tk concl"><code>reset --hard</code> は最後の手段。<strong>先に状態を記録・退避</strong>する。</div>

<!--
復旧では、破壊的な reset より先に status・log・stash・revert・reflog を使います。特に共有済み履歴は revert で打ち消し、失ったように見えるコミットは reflog から救出できる可能性があります。
-->

---

# conflictは「選んで続ける」作業 <Ico name="conflict" class="h1ico"/>

<div class="flow mt-5">
  <div class="flow-step"><span class="k">① 確認</span><span class="d">git status</span></div>
  <div class="flow-arrow"><b>→</b><small>対象</small></div>
  <div class="flow-step"><span class="k">② 編集</span><span class="d">両方を読み選ぶ</span></div>
  <div class="flow-arrow"><b>→</b><small>解決</small></div>
  <div class="flow-step"><span class="k">③ 登録</span><span class="d">git add</span></div>
  <div class="flow-arrow"><b>→</b><small>続行</small></div>
  <div class="flow-step"><span class="k">④ 完了</span><span class="d">--continue</span></div>
</div>

<div class="cols cols-2 mt-5">
  <div class="note"><Ico name="check"/> 続ける：<code>git merge --continue</code> / <code>git rebase --continue</code></div>
  <div class="note"><Ico name="warning"/> 戻る：<code>git merge --abort</code> / <code>git rebase --abort</code></div>
</div>

<div class="tk concl">コンフリクトは故障ではない。<strong>自動で決められない差分</strong>を人が選ぶ。</div>

<!--
コンフリクトは Git が壊れた状態ではなく、どちらの変更を残すか自動判断できない状態です。status で対象を確認し、編集・add・continue の順で進め、迷ったら abort で開始前へ戻ります。
-->

---

# 迷ったらまず使う10コマンド <Ico name="terminal" class="h1ico"/>

<div class="cols cols-2 mt-4">

<div>

| コマンド | 何をする |
|---|---|
| `git status` | いまの状態・ahead/behind |
| `git fetch origin` | 共有先の追跡情報を更新 |
| `git log --oneline --graph --all` | 全体の履歴を見る |
| `git diff A..B` | 2地点の差を見る |
| `git switch -c 新` | ブランチを作って移動 |

</div>

<div>

| コマンド | 何をする |
|---|---|
| `git merge --ff-only` | FF だけ許可 |
| `git rebase origin/main` | 未共有コミットを積み直す |
| `git push origin main` | 共有先へ送る |
| `git revert &lt;commit&gt;` | 共有済み変更を打ち消す |
| `git reflog` | HEAD の移動履歴を探す |

</div>

</div>

<div class="tk concl">困ったら <code>git status</code>。<strong>「いま、どこ?」</strong>に戻る。</div>

<!--
この早見表は、状態確認と安全な復旧を優先した十個です。コマンド名よりも、確認・比較・移動・統合・共有・復旧のどの目的で使うかを結びつけます。
-->

---
layout: section
class: section
chapter: "07 · まとめ"
---

<div class="section__chno">07</div>

<div class="section__eyebrow eyebrow">CHAPTER 07</div>

# まとめ ＆ <span class="grad">次の一歩</span>

<p class="section__lead">核をおさらいして、明日から動ける形に。</p>

<!--
最後に、デッキ全体を七つの判断材料へ圧縮します。全部を覚えるのでなく、この七つから必要なコマンドを調べられる状態がゴールです。
-->

---

# 持ち帰る核は7つ <Ico name="check" class="h1ico"/>

<div class="pillars mt-4">
  <div class="pillar"><span class="pillar__k">4 areas</span><span class="pillar__d">いま変更が<strong>どこにあるか</strong></span></div>
  <div class="pillar"><span class="pillar__k">commit</span><span class="pillar__d">戻れる<strong>スナップショット</strong></span></div>
  <div class="pillar"><span class="pillar__k">branch / HEAD</span><span class="pillar__d">付箋と<strong>現在地</strong></span></div>
  <div class="pillar"><span class="pillar__k">fetch</span><span class="pillar__d">作業を変えず<strong>比較対象を更新</strong></span></div>
  <div class="pillar"><span class="pillar__k">fast-forward</span><span class="pillar__d">分岐なしなら<strong>付箋移動</strong></span></div>
  <div class="pillar"><span class="pillar__k">merge</span><span class="pillar__d">共有履歴を<strong>書き換えず合流</strong></span></div>
  <div class="pillar"><span class="pillar__k">rebase</span><span class="pillar__d">未共有の自分用を<strong>積み直す</strong></span></div>
</div>

<div class="tk concl">この核で <code>behind</code>・<code>FF</code>・<code>rebase</code> の会話は、ほぼ読める。</div>

<!--
四つの置き場所、コミット、ブランチと HEAD、fetch、fast-forward、merge、rebase を順に読み上げます。迷ったときは現在地と共有済みかどうかへ戻れば、次の調査や操作を選べます。
-->

---

# 明日は安全な1周を試す <Ico name="rocket" class="h1ico"/>

<div class="cols cols-2 mt-4">

<div class="card accent">

### <Ico name="rocket"/> 小さな練習リポジトリで
- `switch -c` → 編集 → `add` → `commit`
- `fetch` → `status` → `log --graph`
- 未共有ブランチで `rebase` を **1回体験**

</div>

<div class="card accent">

### <Ico name="book"/> キャッチアップ
- 一次情報：<a class="doc" href="https://git-scm.com" target="_blank" rel="noopener">git-scm.com</a>（公式 Book）
- 迷ったら「**いま、どこ?**」（`status`/`HEAD`）
- 危険な操作の前に **バックアップ**

</div>

</div>

<div class="tk concl">全部覚えなくていい。<strong>地図</strong>さえあれば迷子にならない ── それが「情報弱者にならない」。</div>

<!--
明日は本番リポジトリではなく、小さな練習用リポジトリで一周してください。status と log で前後を観察すると、今日の地図と実際の履歴が結びつきます。
-->

---
layout: center
class: section
---

<div class="closing-in flex flex-col items-center text-center">

<BrandLogo size="lg" />

<div class="mt-6" style="font-size: 1.8rem; font-weight: 900">
ありがとうございました <Ico name="thumbsup" class="h1ico"/>
</div>

<div class="closing__thesis">
「いま、どこ？」が分かれば、<strong>Git はこわくない。</strong>
</div>

<div class="cover__series is-1line mt-4" style="justify-content:center">
  <span class="tag">SERIES</span>
  <span class="cs-nowrap">「情報強者までいかずとも、情報弱者にならないためのコンテンツ」シリーズ #02</span>
</div>

<div class="mt-8">
  <AuthorBadge />
</div>

</div>

<!--
最初に投げかけた「いま、どこ？」へ、4つのエリアと参照の動きで答えられるようになったことを確認します。丸暗記ではなく、状態を観察して次の一手を選ぶ地図を持ち帰ってください。ありがとうございました。
-->
