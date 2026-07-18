---
theme: default
title: Git、こわくない
titleTemplate: '%s — JoJo'
info: Gitを「4つのエリア」「コミットは写真」「ブランチは付箋」で学び、安全な次の一手を選べるようになる日本語入門。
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
JoJo シリーズ第2弾です。最初に「Git はコマンド暗記の道具ではなく、状態の置き場所と参照の動きを見る道具」と伝えます。表紙右の分岐図は、このあと扱う branch と merge の予告です。受講者には、いま怖い表示や操作を一つ思い浮かべてもらい、最後に同じ表示を自分の言葉で説明できるか確かめます。今日は速さより、迷ったときに戻れる地図を持ち帰ることを優先します。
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
このページでは、単純化と不正確さを同じものにしない姿勢を共有します。本文では代表的な状態へ絞りますが、実際の結果は Git の設定、ホスティングサービス、チーム運用で変わります。特に reset、強制 push、共有履歴の書き換えは、この資料だけを根拠に実行しません。まず status と log で対象を確認し、必要ならバックアップを作り、各ページ末尾の公式資料から一次情報へ進むよう案内します。
-->

---

# 「いま、どこ？」を説明できるようになる <Ico name="target" class="h1ico"/>

<div class="goal-bridge">
  <div class="goal-side is-start">
    <div class="goal-side__label"><Ico name="help"/> 入口：表示の意味が不安</div>
    <ul>
      <li>経験済み：<code>add</code> / <code>commit</code> / <code>push</code></li>
      <li>初めて区別：<strong>clone / fetch / fork</strong></li>
      <li>不安な表示：<span class="gterm" data-term="detached-head">detached HEAD</span> / <code>behind</code></li>
    </ul>
  </div>
  <div class="goal-arrow" aria-hidden="true">→</div>
  <div class="goal-side is-finish">
    <div class="goal-side__label"><Ico name="target"/> 出口：次の一手を説明できる</div>
    <ul>
      <li>変更が<strong>4つのエリアのどこにあるか</strong>言える</li>
      <li>履歴を<strong>写真と付箋</strong>で読める</li>
      <li>履歴に残す単位を見て <span class="nw"><strong>merge / squash / rebase</strong> を選べる</span></li>
    </ul>
  </div>
</div>

<div class="route-strip">
  <b>地図</b><span>→</span><b>写真と付箋</b><span>→</span><b>同期</b><span>→</span><b>合流</b><span>→</span><b>復旧</b>
</div>

<div class="tk concl">暗記ではなく、<strong>状態を見て安全な選択肢を説明する</strong>ことがゴール。</div>

<!--
左から右へ読みます。入口は「操作経験はあるが、何がどこへ動くかは曖昧」という状態です。出口では、コマンドを全部覚える必要はありません。4つのエリア、写真と付箋、共有済みかどうかという3つの判断材料から、確認・統合・復旧の候補を言えることを目指します。detached HEAD も後半へ放置せず、HEAD のページで「どう戻るか」まで回収すると予告します。
-->

---

# 目次｜地図から復旧まで7章 <Ico name="map" class="h1ico"/>

<div class="agenda-grid">
  <div class="agenda-item"><span class="agenda-item__no">01</span><div><div class="agenda-item__title">4つのエリア</div><div class="agenda-item__desc">変更が置かれる場所を先に知る</div></div></div>
  <div class="agenda-item"><span class="agenda-item__no">02</span><div><div class="agenda-item__title">写真と付箋</div><div class="agenda-item__desc">commit / branch / HEAD の核</div></div></div>
  <div class="agenda-item"><span class="agenda-item__no">03</span><div><div class="agenda-item__title">サーバーとの同期</div><div class="agenda-item__desc">clone / fetch / pull / fork</div></div></div>
  <div class="agenda-item"><span class="agenda-item__no">04</span><div><div class="agenda-item__title">履歴の合流</div><div class="agenda-item__desc">FF / merge / squash / rebase</div></div></div>
  <div class="agenda-item"><span class="agenda-item__no">05</span><div><div class="agenda-item__title">実務シナリオ</div><div class="agenda-item__desc">確認 → 整列 → 共有をつなぐ</div></div></div>
  <div class="agenda-item"><span class="agenda-item__no">06</span><div><div class="agenda-item__title">復旧</div><div class="agenda-item__desc">退避・取り消し・救出・競合</div></div></div>
  <div class="agenda-item"><span class="agenda-item__no">07</span><div><div class="agenda-item__title">判断軸と次の一歩</div><div class="agenda-item__desc">明日試す一周と公式資料</div></div></div>
  <div class="agenda-thesis"><Ico name="compass"/><div>主役はコマンドではなく、<span class="nw"><strong>「いま、どこ？」を確かめる順序</strong></span></div></div>
</div>

<!--
全体を先に見せ、途中で知らない用語が出ても現在地を失わないようにします。前半は Git の内部を「置き場所」「写真」「付箋」で読む土台、後半はサーバー同期、合流、復旧という実務判断です。第5章は一つの状況を図からコマンドへ分けて追い、第7章のあとに公式資料と用語集を置きます。時間が短い場合でも、01・02・03・06を優先すれば安全な最低限の地図が残ります。
-->

---
layout: section
class: section chapter-slide
chapter: "01 · 地図"
---

<div class="section__chno" aria-hidden="true">01</div>

<div class="section__eyebrow eyebrow">CHAPTER 01</div>

# まず<span class="grad">“地図”</span>を持つ

<p class="section__lead">コマンドの前に、ファイルの「いまいる場所」を押さえる。</p>

<!--
最初の章では、Git を四つの置き場所として捉えます。Working Tree、Staging、Local Repo、Remote Repo を、専門用語の定義ではなく「変更がいま置かれている場所」として見ます。ここで現在地の地図を持つと、add・commit・push・fetch がすべて「何を、どこからどこへ動かすか」に見えてきます。章の最後に写真と付箋を予告し、次のメンタルモデルへつなげます。
-->

---

# 4つのエリアで現在地が分かる <Ico name="map" class="h1ico"/>

<div class="flow area-map mt-5">
  <div class="flow-step"><span class="k">Working Tree</span><span class="d">作業中のファイル</span></div>
  <div class="flow-arrow"><b>→</b><small>git add</small></div>
  <div class="flow-step"><span class="k">Staging</span><span class="d">次のコミットの予約</span></div>
  <div class="flow-arrow"><b>→</b><small>git commit</small></div>
  <div class="flow-step"><span class="k">Local Repo</span><span class="d">.git ／ 自分の履歴</span></div>
  <div class="flow-arrow"><b>→</b><small>git push</small></div>
  <div class="flow-step"><span class="k">Remote</span><span class="d">origin ／ 共有履歴</span></div>
</div>

<div class="area-return area-return--map">
  <span class="area-return__command"><Ico name="download"/><code>git fetch</code></span>
  <span><strong>Remote の履歴</strong>を取得し、<strong>Local Repo 内の追跡参照</strong>を更新。作業中のファイルは変えない</span>
</div>

<div class="tk concl">コマンドは、<strong>どの状態をどこへ動かすか</strong>を指示している。</div>

<!--
左から右へ、いま編集しているファイル、次に記録する変更の予約、自分の履歴、共有先の履歴です。add・commit・push は右へ進みますが、fetch は Remote の履歴を Working Tree へ上書きする操作ではありません。Local Repo 内の remote-tracking branch を更新し、比較材料だけを新しくします。この非対称性が pull との違いなので、下の戻り矢印を必ず指して説明します。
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

<div class="metaphor-preview">
  <div class="metaphor-preview__item">
    <div class="metaphor-preview__icon"><Ico name="camera"/></div>
    <div>
      <div class="metaphor-preview__title">コミット ＝ 写真</div>
      <div class="metaphor-preview__desc">その時点の全体像を残す。<span class="nw">あとで比べ、戻る手掛かりにする。</span></div>
    </div>
  </div>
  <div class="metaphor-preview__divider" aria-hidden="true"></div>
  <div class="metaphor-preview__item">
    <div class="metaphor-preview__icon"><Ico name="bookmark"/></div>
    <div>
      <div class="metaphor-preview__title">ブランチ ＝ 付箋</div>
      <div class="metaphor-preview__desc">写真を指す軽い目印。<span class="nw">新しい写真で前へ動く。</span></div>
    </div>
  </div>
</div>

<div class="tk concl">次の章では、この比喩を<strong>実際の参照の動き</strong>で確かめる。</div>

<!--
Git が難しく見える主因は、操作より用語が先に増えることです。ここでは二つの比喩だけを予告し、まだ細部は説明しません。写真は「差分だけ」ではなく、その時点の追跡対象の全体像を復元できる記録です。付箋はフォルダのコピーではなく、どの写真を指すかという軽い参照です。次の2枚で、比喩と実際の仕組みがどこまで対応するかを図で証明します。
-->

---
layout: section
class: section chapter-slide
chapter: "02 · メンタルモデル"
---

<div class="section__chno" aria-hidden="true">02</div>

<div class="section__eyebrow eyebrow">CHAPTER 02</div>

# 核となる<span class="grad">メンタルモデル</span>

<p class="section__lead">ここだけ先に腹落ちさせる。あとは全部、この応用。</p>

<!--
この章はデッキの中心です。以降の clone、fetch、merge、rebase は、すべてコミットと参照の関係として読めます。まずコミットを「履歴に積まれた写真」、ブランチを「写真を指して動く付箋」として分けます。比喩だけで終わらせず、HEAD → branch → commit という実際の指し方まで確認します。時間が短い発表でも、この章は省略しません。
-->

---

# <span class="gterm" data-term="commit">コミット</span>は履歴のスナップショット <Ico name="camera" class="h1ico"/>

<div class="cols cols-2 mt-5">

<div>

変更の <span class="nw">**「写真」**</span>。<span class="nw">各写真には **固有 ID**（例：`7680301`）が付きます。</span>

- 差分でなく「その時点の **全体像**」を記録
- 作成済みコミットは **不変**。<span class="nw">修正は **新しいコミット**へ</span>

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
左の説明から右の3枚の写真へ読み進めます。Git は内部で効率よく差分を利用しますが、学習上は各コミットからその時点の追跡対象ファイル一式を復元できる「スナップショット」と捉えると安全です。作成済みコミットを直接上書きするのではなく、通常の修正は新しい写真として積みます。だから作業中だけの変更より、意味のある単位で commit した状態のほうが比較・復旧しやすくなります。
-->

---

# <span class="gterm" data-term="branch">ブランチ</span>はコミットを指す付箋 <Ico name="bookmark" class="h1ico"/>

<div class="cols cols-2 branch-model mt-5">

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
  <div class="brhead"><span class="chip k-head">HEAD</span><span class="ar">→</span><span class="chip">main</span><span class="ar">→</span><strong>C</strong><span class="muted">（現在地）</span></div>
</div>

<div class="figcap">新しく <strong>D</strong> を作ると <strong>main と HEAD</strong> が D へ進む。<span class="nw">A・B・C は動かず</span>、<span class="nw">動くのは付箋だけ</span>。</div>

<div class="note mt-2"><span class="gterm" data-term="detached-head"><strong>detached HEAD</strong></span> で commit したら、<span class="nw">付箋で救出：</span><code>git switch -c rescue</code></div>

</div>

</div>

</div>

<div class="tk concl">ブランチ作成は <strong>一瞬</strong>。付箋を1枚足すだけだから。</div>

<!--
右図は A → B → C の順に読みます。main という付箋が C を指し、HEAD は通常 main を通して C を指します。新しく D を commit すると、過去の写真は動かず main の付箋だけが D へ進みます。detached HEAD は HEAD がコミットを直接指す状態です。新しい commit を作った場合は、main へ戻る前に `git switch -c rescue` でブランチを作り、見失わないようにします。
-->

---

# 5語でGitの地図が読める <Ico name="compass" class="h1ico"/>

<div class="mt-5">

| 用語 | ひとことで | 補足 |
|---|---|---|
| <span class="gterm" data-term="commit">**commit**</span> | 変更のスナップショット | 固有ハッシュ ID が付く |
| <span class="gterm" data-term="branch">**branch**</span> | コミットを指す付箋 | 実体は「どのコミットを指すか」 |
| <span class="gterm" data-term="head">**HEAD**</span> | いまの現在地 | 通常は現在のブランチを指す |
| <span class="gterm" data-term="origin">**origin**</span> | 共有先へ付けた別名 | clone 元に付く慣例名 |
| <span class="gterm" data-term="origin-main">**origin/main**</span> | 取得済みの共有側 main | 手元にある remote-tracking branch |

</div>

<div class="tk concl">この <strong>5語</strong> が地図の“地名”。以降は、この上を動くだけ。</div>

<div class="nextcue">ここまでは <strong>自分の PC の中</strong> の話。次は <span class="go">サーバー（origin）との関係</span> ── fetch / push と「遅れ・先行」へ。</div>

<!--
この表は暗記テストではなく、次章の地図記号です。特に origin と origin/main を分けます。origin は接続先リポジトリに付けた名前、origin/main は最後に fetch した共有側 main の状態を手元で覚える remote-tracking branch です。サーバー上の main そのものではありません。分からなくなった用語は下線付きの語をクリックすると用語集へ移動でき、戻るボタンでこのページへ帰れます。
-->

---
layout: section
class: section chapter-slide
chapter: "03 · 同期"
---

<div class="section__chno" aria-hidden="true">03</div>

<div class="section__eyebrow eyebrow">CHAPTER 03</div>

# サーバーとの<span class="grad">やりとり</span>

<p class="section__lead">自分の PC（local）とサーバー（origin）の関係を整理する。</p>

<!--
ここからは、サーバー側のリポジトリと手元のリポジトリを分けます。初回に複製を作る clone、複製済みの観測を更新する fetch、取得と統合を続けて行う pull、サーバー側へ別コピーを作る fork を順に整理します。用語ではなく「どこにコピーがあり、どの参照が動くか」を見ます。章末では fetch 後の ahead・behind・diverged を3枚の履歴図で読み分けます。
-->

---

# <span class="gterm" data-term="clone">clone</span>は「最初の複製」、shallowは「浅い複製」 <Ico name="download" class="h1ico"/>

<div class="lead mt-3">まだ手元にリポジトリがないとき、サーバーから<strong>最初のローカル複製</strong>を作るのが <code>clone</code>。</div>

<div class="cols cols-2 mt-4">

<div class="card accent">

### 通常の <span class="gterm" data-term="clone">clone</span>

<div class="cmd"><span class="cmd__lbl">初回</span><code>git clone &lt;URL&gt;</code></div>

- 通常の履歴を取得
- 共有先を <code>origin</code> として設定
- デフォルトブランチを <strong>checkout</strong>（作業ツリーへ展開）

</div>

<div class="card">

### shallow clone（浅い複製）

<div class="cmd"><span class="cmd__lbl">軽量</span><code>git clone --depth 1 &lt;URL&gt;</code></div>

- <span class="nw">デフォルトブランチの最新ファイル一式を得る</span>
- 過去履歴は「深さ 1」に限定

<div class="cmd mt-3"><span class="cmd__lbl">完全化</span><code>git fetch --unshallow</code></div>

</div>

</div>

<div class="tk concl">履歴を調べるなら<strong>通常 clone</strong>。一時的な確認や CI で軽く始めるなら <strong>shallow clone</strong>。</div>

<!--
通常 clone は単なるファイルダウンロードではありません。新しいディレクトリとローカルリポジトリを作り、通常は履歴を取得し、共有先を origin として登録し、デフォルトブランチを作業ツリーへ checkout します。depth 1 は最新ファイル一式を早く得る代わりに過去履歴を限定します。履歴比較や blame が必要になったら、共有元が完全な履歴を持つことを確認して fetch --unshallow で完全化します。
-->

---

# fetchは確認、pullは統合、pushは送信 <Ico name="swap" class="h1ico"/>

<div class="lead mt-3">すでに clone 済みなら、<strong>取得だけ</strong>か、<strong>現在の作業へ統合する</strong>かを分けて考える。</div>

<div class="stack gap-sm mt-3">

<div class="row accent rowline">
<div class="row__head"><span class="row__ico"><Ico name="download"/></span><span class="row__title"><span class="gterm" data-term="fetch">git fetch</span></span></div>
<div class="row__body">共有先の履歴と追跡参照を取得。<span class="nw">作業ツリーへは統合しない</span></div>
</div>

<div class="row accent rowline">
<div class="row__head"><span class="row__ico"><Ico name="layers"/></span><span class="row__title"><span class="gterm" data-term="pull">git pull</span></span></div>
<div class="row__body">概ね <code>git fetch</code> ＋ <strong>merge / rebase で統合</strong>。設定により挙動が変わる</div>
</div>

<div class="row accent-b rowline">
<div class="row__head"><span class="row__ico"><Ico name="upload"/></span><span class="row__title">git push</span></div>
<div class="row__body">自分のコミットを <strong>送る</strong> <span class="nw">＝ ポストに投函</span></div>
</div>

</div>

<div class="tk concl"><Ico name="bulb"/> 迷ったら <code>fetch</code> で<strong>観測だけ更新</strong>し、差を見てから統合する。</div>

<!--
3段を上から読みます。fetch は共有先の履歴を取得し、origin/main などの remote-tracking branch を更新しますが、現在のブランチや作業ファイルへは統合しません。pull は fetch 後に、設定された方針で merge または rebase まで進めます。乖離時に方針が未設定なら選択を求められることもあります。学習中は fetch → status / log と分け、観測と統合を同時にしない流れを勧めます。
-->

---

# <span class="gterm" data-term="fork">fork</span>はサーバー上の「自分用コピー」 <Ico name="cloud" class="h1ico"/>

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
上の図を左から読みます。fork は Git コマンドではなく、GitHub や Azure DevOps などのホスティングサービスが作るサーバー側の別リポジトリです。自分の fork を clone すると origin は自分側を指します。元リポジトリは慣例的に upstream という名前で追加し、自分側へ push してから元へ Pull Request を送ります。単に元を手元で読むだけなら clone、更新を見るだけなら fetch で十分です。
-->

---

# ahead / behindは「付箋の位置」で読める <Ico name="warning" class="h1ico"/>

<div class="lead mt-2"><code>git fetch</code> 後に、手元の <code>main</code> と追跡参照 <code>origin/main</code> が<strong>どこを指すか</strong>を比べます。</div>

<div class="sync-grid">
  <div class="sync-state">
    <div class="sync-state__head"><strong>behind</strong><span>共有側が先</span></div>
    <svg viewBox="0 0 260 92" aria-hidden="true">
      <path class="track" d="M28 48H224"/>
      <circle class="node" cx="42" cy="48" r="9"/><circle class="node" cx="92" cy="48" r="9"/>
      <circle class="node is-remote" cx="142" cy="48" r="9"/><circle class="node is-remote" cx="192" cy="48" r="9"/>
      <text x="66" y="20">main ↑</text><text x="145" y="84">origin/main ↑</text>
    </svg>
    <div class="sync-state__action">差を確認してから <strong>統合</strong></div>
  </div>
  <div class="sync-state is-ahead">
    <div class="sync-state__head"><strong>ahead</strong><span>手元が先</span></div>
    <svg viewBox="0 0 260 92" aria-hidden="true">
      <path class="track is-local" d="M28 48H224"/>
      <circle class="node" cx="42" cy="48" r="9"/><circle class="node" cx="92" cy="48" r="9"/>
      <circle class="node is-local" cx="142" cy="48" r="9"/><circle class="node is-local" cx="192" cy="48" r="9"/>
      <text x="42" y="84">origin/main ↑</text><text x="166" y="20">main ↑</text>
    </svg>
    <div class="sync-state__action">内容を確認して <strong>push</strong></div>
  </div>
  <div class="sync-state is-diverged">
    <div class="sync-state__head"><strong>diverged</strong><span>双方に差</span></div>
    <svg viewBox="0 0 260 92" aria-hidden="true">
      <path class="track" d="M28 46H104M104 46L174 24M104 46L174 70"/>
      <circle class="node" cx="42" cy="46" r="9"/><circle class="node" cx="92" cy="46" r="9"/>
      <circle class="node is-remote" cx="178" cy="23" r="9"/><circle class="node is-local" cx="178" cy="69" r="9"/>
      <text x="188" y="26">origin/main</text><text x="188" y="73">main</text>
    </svg>
    <div class="sync-state__action"><strong>merge / rebase</strong> を判断</div>
  </div>
</div>

<div class="tk concl"><code>fetch</code> → <code>status</code> / <code>log</code> で、<strong>付箋の差を見てから</strong>選ぶ。</div>

<!--
3枚を左から読みます。behind は origin/main の付箋だけが先、ahead は main の付箋だけが先、diverged は共通の写真から双方が別方向へ進んだ状態です。数字は良し悪しではなく、二つの参照間にあるコミット数の差です。必ず fetch で比較対象を新しくし、status と log で中身を見ます。behind だから即 pull、ahead だから即 push と決めず、誰のどの変更かを確認してから統合方法を選びます。
-->

---
layout: section
class: section chapter-slide
chapter: "04 · 合流"
---

<div class="section__chno" aria-hidden="true">04</div>

<div class="section__eyebrow eyebrow">CHAPTER 04</div>

# ブランチを<span class="grad">合流</span>する

<p class="section__lead">分岐と共有状況、履歴に残す単位から、合流方法を選ぶ。</p>

<!--
分岐した履歴を再び一つにする方法を扱います。最初に分岐がない fast-forward、次に通常 merge、squash merge、rebase を順に比べます。判断軸は見た目の好みではなく、個別コミットを追跡するか、PR単位へ畳むか、未共有履歴を積み直すかです。squash後のbranch整理では、祖先判定だけに頼らず内容を確かめる安全手順まで扱います。
-->

---

# 分岐がなければ<span class="gterm" data-term="fast-forward">fast-forward</span> <Ico name="branch" class="h1ico"/>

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
図は A → B → C の一直線です。main が B、fix が C を指し、main 側に独自コミットがなければ、main の付箋を C へ進めるだけで合流できます。新しいマージコミットは作りません。`--ff-only` は、実は分岐していた場合に自動で別の合流へ進まず停止する安全弁です。失敗したら無理に続けず、fetch と log へ戻って履歴の形を確認します。
-->

---

# <span class="gterm" data-term="merge-rebase">merge</span>は合流の記録を残す <Ico name="merge" class="h1ico"/>

<div class="cols cols-2 mt-4">

<div>

**両方が分岐**したときの合流。<span class="nw">**M ＝ 2つの親を持つマージコミット**</span>（図の右端）。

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
図では B から main と feature が分かれ、最後に M で合流します。M は二つの親を持つマージコミットで、どちらの枝をいつ合わせたかを履歴へ残します。既存の C と E のコミット ID は変わりません。そのため、すでに他の人が取得した共有履歴を合流するときの基本です。履歴が枝分かれして見えることは欠点だけではなく、作業の境界を残すという意味があります。
-->

---

# <span class="gterm" data-term="squash-merge">squash merge</span>はPRを新しい1コミットへ畳む <Ico name="layers" class="h1ico"/>

<div class="lead mt-2"><code>feature</code> の A–B–C が持つ<strong>合計差分</strong>を、target の <code>main</code> 上へ新しい <strong>S</strong> として取り込む。</div>

<div class="scenario-compare">
  <div class="scenario-panel">
    <div class="scenario-panel__title">BEFORE｜source branch</div>
    <div class="scenario-lane"><span class="scenario-lane__label">main</span><div class="scenario-history"><span class="scenario-node">O</span></div></div>
    <div class="scenario-lane"><span class="scenario-lane__label">feature</span><div class="scenario-history"><span class="scenario-node">O</span><span class="scenario-edge"></span><span class="scenario-node is-local">A</span><span class="scenario-edge"></span><span class="scenario-node is-local">B</span><span class="scenario-edge"></span><span class="scenario-node is-local">C</span></div></div>
    <div class="scenario-summary">試行錯誤を含む複数commit</div>
  </div>
  <div class="scenario-arrow" aria-hidden="true">→</div>
  <div class="scenario-panel is-goal">
    <div class="scenario-panel__title">AFTER｜target branch</div>
    <div class="scenario-lane"><span class="scenario-lane__label">main</span><div class="scenario-history"><span class="scenario-node">O</span><span class="scenario-edge"></span><span class="scenario-node is-local">S</span></div></div>
    <div class="scenario-lane"><span class="scenario-lane__label">feature</span><div class="scenario-history"><span class="scenario-node">O</span><span class="scenario-edge"></span><span class="scenario-node">A</span><span class="scenario-edge"></span><span class="scenario-node">B</span><span class="scenario-edge"></span><span class="scenario-node">C</span></div></div>
    <div class="scenario-summary">mainに入るのはA/B/Cではなく、新しいS</div>
  </div>
</div>

<div class="cmd mt-3"><span class="cmd__lbl">GitHub PR</span><code>gh pr merge &lt;番号&gt; --squash</code><span class="cmd__cap">mainへの直接pushではない</span></div>

<div class="tk concl">A/B/CのSHAと <strong>SのSHAは別物</strong>。<a class="doc" href="https://docs.github.com/ja/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges" target="_blank" rel="noopener">GitHub Docs</a></div>

<!--
図は左から右へ読みます。feature の A・B・C をそのまま main の祖先へ接続するのではなく、三つの合計差分から新しい S を作り、target branch の main へ追加します。GitHub CLI の例は既存PRをsquash mergeする操作で、mainへ直接pushする例ではありません。source branchを削除するまではA・B・Cも残り、Sとは別のSHAを持つことを強調します。
-->

---

# squashはPR単位で残し、<br><span class="nw">commit粒度を畳む</span> <Ico name="scales" class="h1ico"/>

<div class="cols cols-2 mt-4">

<div class="card good">

### <Ico name="check"/> mainで得るもの

- 機能・PR単位の<strong>短い履歴</strong>
- 取り消すときの対象が<strong>S 1個</strong>
- WIPや修正commitをtarget履歴へ持ち込まない

</div>

<div class="card warn">

### <Ico name="warning"/> mainで畳まれるもの

- 元commitごとの<strong>粒度・順序・個別メッセージ</strong>
- <strong>commit別のauthor情報</strong>を追う手掛かり
- source SHAとtarget SHAの<strong>同一性</strong>

</div>

</div>

<div class="note mt-4"><Ico name="bulb"/> A・B・Cが「完全に消える」のではない。source branchやreflogに残る場合があるが、<strong>mainの祖先には入らない</strong>。</div>

<div class="tk concl">個別commitを監査するなら<strong>通常merge</strong>、PR単位の読みやすさなら<strong>squash</strong>。常に一択ではない。</div>

<!--
左はsquash mergeの利点、右は引き換えにtarget branchで失う追跡粒度です。S一つをrevertすればPR全体を取り消しやすい一方、A・B・Cの順序や個別メッセージ、author情報はmainの独立commitとしては残りません。ただし元commitが世界中から即消えるわけではありません。監査やbisectで個別commitを追いたいチームは通常merge、PR単位で読むチームはsquashを選びます。
-->

---

# squash後は、祖先判定と内容反映が一致しない <Ico name="warning" class="h1ico"/>

<div class="cols cols-2 mt-4">

<div>
  <div class="scenario-panel is-goal">
    <div class="scenario-panel__title">SQUASH後｜祖先関係</div>
    <div class="scenario-lane"><span class="scenario-lane__label">main</span><div class="scenario-history"><span class="scenario-node">O</span><span class="scenario-edge"></span><span class="scenario-node is-local">S</span></div></div>
    <div class="scenario-lane"><span class="scenario-lane__label">feature</span><div class="scenario-history"><span class="scenario-node">O</span><span class="scenario-edge"></span><span class="scenario-node">A</span><span class="scenario-edge"></span><span class="scenario-node">B</span><span class="scenario-edge"></span><span class="scenario-node">C</span></div></div>
  </div>
  <div class="scenario-summary">変更内容は同じでも、A/B/C は S の祖先ではない</div>
</div>

<div class="stack gap-sm">
  <div class="card accent"><div class="cmd"><code>git branch --merged main</code></div><p>mainからtipへ<strong>到達できるbranch</strong>だけを列挙</p></div>
  <div class="card warn"><div class="cmd"><code>git branch -d feature</code></div><p><strong class="nw">HEADまたは設定済みの追跡先</strong>への祖先判定で、<strong class="nw">未mergeとして拒否</strong>し得る</p></div>
</div>

</div>

<div class="note mt-4"><Ico name="warning"/> 拒否は「HEADまたは追跡先からA/B/Cへ到達できない」という意味。<strong>変更が未反映という証明ではない</strong>。</div>

<div class="tk concl">squash後は、祖先関係だけで「消してよい／未反映」を決めない。<a class="doc" href="https://git-scm.com/docs/git-branch" target="_blank" rel="noopener">git-branch</a></div>

<!--
ここが通常mergeとの重要な差です。squashではmainに新しいSを作るため、A・B・Cはmainの祖先になりません。`branch --merged main` はmainからの到達可能性、`branch -d` は設定済みの追跡先（upstream branch）、なければHEADからの到達可能性を見ます。内容の同一性ではないため、拒否は安全弁として正常でも未反映の証明にはなりません。次ページでPR・作業ツリー・内容の順に証拠を集めます。
-->

---

# 削除は「PR・作業・内容」の3段階で確認 <Ico name="search" class="h1ico"/>

<ol class="command-sequence command-sequence--stages">
  <li><span class="command-sequence__no">1</span><div><strong>PR</strong><br><code>gh pr view &lt;番号&gt; --json state,mergedAt</code><br><code>gh pr list --head feature --state open</code><div class="command-sequence__why">対象PRがMERGEDで、同じbranchのopen PRがないか</div></div></li>
  <li><span class="command-sequence__no">2</span><div><strong>worktree</strong><br><code>git worktree list</code><br><code>git -C &lt;path&gt; status --short</code><div class="command-sequence__why">対象の場所と、未保存変更がないことを確認</div></div></li>
  <li class="command-sequence__wide"><span class="command-sequence__no">3</span><div><strong>内容</strong><div class="command-evidence-grid">
    <div><code>git diff --quiet main feature</code><div class="command-sequence__why">treeが同じなら終了code 0</div></div>
    <div><code>git cherry main feature</code><div class="command-sequence__why"><code>-</code>は同等patchあり。squash後は<code>+</code>も残り得る</div></div>
    <div class="command-evidence-grid__wide"><strong>必要時：</strong><code>git cherry</code>だけで判定できなければ、合成差分とSのpatch IDを比較（補足参照）</div>
  </div></div></li>
</ol>

<div class="note mt-3"><strong>確認問題：</strong><code>git branch -d feature</code> が拒否したら、最初に <code>-D</code> を付ける？ <strong>答え：いいえ。</strong><br>全部を確認し、<strong>dirty・固有commit・固有file・tree差分</strong>を1つでも見つけたら削除しない。</div>

<div class="tk concl"><code>git branch -D</code> は拒否直後の答えではない。<a class="doc" href="https://git-scm.com/docs/git-cherry" target="_blank" rel="noopener">git-cherry</a> / <a class="doc" href="https://git-scm.com/docs/git-patch-id" target="_blank" rel="noopener">git-patch-id</a></div>

<!--
答えは「すぐに-Dを付けない」です。PRがmergedでopen PRがなく、対象worktreeがcleanで、mainとfeatureのtreeに差がないことを確認します。`git cherry`の`-`は同等patchがmainにある証拠ですが、複数commitのsquashでは`+`も残り得ます。必要なら`git diff $(git merge-base main feature)..feature | git patch-id --stable`と`git show S | git patch-id --stable`の先頭IDを比較します。
-->

---

# <span class="gterm" data-term="merge-rebase">rebase</span>は土台を置き直す <Ico name="rebase" class="h1ico"/>

<div class="cols cols-2 mt-4">

<div>

コミットを <span class="nw">**別の土台に置き直す**</span>操作。<span class="nw">結果の履歴は一直線。</span>

<div class="uses mt-3">
  <div class="use is-when"><span class="use__k">こんなとき</span><span class="use__b"><strong>自分専用</strong>ブランチを最新に追従させたい</span></div>
  <div class="use is-then"><span class="use__k">こうなる</span><span class="use__b">自分のコミットが最新の<strong>上に積み直り</strong>、履歴は一直線</span></div>
</div>

<div class="cmd mt-3"><span class="cmd__lbl">例</span><code>git rebase main</code></div>

<div class="note mt-3"><Ico name="warning"/> <strong>ID が変わる</strong>（<code>8abd985</code>→<code>7680301</code>）。<span class="nw">元の変更を、新しい土台へ適用し直す。</span> <span class="nw">結果は別 commit。</span></div>

</div>

<div>

<div class="scenario-panel">
  <div class="scenario-panel__title">BEFORE｜古い土台から分岐</div>
  <div class="scenario-lane"><span class="scenario-lane__label">main</span><div class="scenario-history"><span class="scenario-node">A</span><span class="scenario-edge"></span><span class="scenario-node">B</span><span class="scenario-edge"></span><span class="scenario-node">C</span></div></div>
  <div class="scenario-lane"><span class="scenario-lane__label">fix</span><div class="scenario-history"><span class="scenario-node">A</span><span class="scenario-edge"></span><span class="scenario-node is-local">X</span></div></div>
</div>
<div class="scenario-panel is-goal mt-3">
  <div class="scenario-panel__title">AFTER｜最新の上で作り直す</div>
  <div class="scenario-lane"><span class="scenario-lane__label">fix</span><div class="scenario-history"><span class="scenario-node">A</span><span class="scenario-edge"></span><span class="scenario-node">B</span><span class="scenario-edge"></span><span class="scenario-node">C</span><span class="scenario-edge"></span><span class="scenario-node is-local">X′</span></div></div>
</div>

</div>

</div>

<div class="tk concl">＝ 変更を <strong>別の土台へ再適用</strong>する。新しいスナップショットと ID になる。</div>

<!--
右図の BEFORE では fix の X が古い A を土台にしています。rebase 後は C の上で同じ変更を再適用し、新しい X′ を作ります。内容が似ていても別コミットなので ID は変わります。一直線になる見た目だけを理由に選びません。自分だけが持つ未共有コミットを最新へ追従させる場面に限定し、他の人が参照済みの共有履歴には原則使わないと強調します。
-->

---

# 合流は「何を履歴に残すか」で選ぶ <Ico name="scales" class="h1ico"/>

<div class="stack gap-sm mt-4">
  <div class="row rowline accent">
    <div class="row__head"><span class="row__ico"><Ico name="merge"/></span><span class="row__title">通常 merge</span></div>
    <div class="row__body"><strong>元commitと合流点M</strong>を残す。監査や個別commitの追跡向け。</div>
  </div>
  <div class="row rowline accent-b">
    <div class="row__head"><span class="row__ico"><Ico name="layers"/></span><span class="row__title">squash merge</span></div>
    <div class="row__body"><strong>PR単位の新commit S</strong>を残す。読みやすいmainと一括revertを重視。</div>
  </div>
  <div class="row rowline">
    <div class="row__head"><span class="row__ico"><Ico name="rebase"/></span><span class="row__title">rebase</span></div>
    <div class="row__body">未共有commitを<strong>新しい土台へ積み直す</strong>。他者が参照済みなら原則避ける。</div>
  </div>
</div>

<div class="tk concl"><Ico name="bulb"/> <strong>追跡粒度</strong>ならmerge、<strong>PR単位</strong>ならsquash、<strong>未共有の土台替え</strong>ならrebase。</div>

<!--
三つを上から読みます。通常mergeはsource commitを祖先として残すので監査やbisectで個別commitを追いやすく、squash mergeはPR全体を新しいSへ畳むのでmainを機能単位で読みやすくします。rebaseは未共有の自分用commitを新しい土台へ適用し直す操作です。「常にsquashが正解」ではありません。チームの監査要件、revert単位、共有状況に合わせてリポジトリの運用ルールを優先します。
-->

---
chapter: "05 · 実例"
---

# 実例は「前提の図」から始める <Ico name="map" class="h1ico"/>

<div class="lead mt-2">状況：<code>fix</code> に<strong>未共有の修正 X</strong> が1個。手元の <code>main</code> は共有側より3コミット遅れ。</div>

<div class="scenario-compare">
  <div class="scenario-panel">
    <div class="scenario-panel__title">BEFORE｜いまの付箋</div>
    <div class="scenario-lane"><span class="scenario-lane__label">origin/main</span><div class="scenario-history"><span class="scenario-node">A</span><span class="scenario-edge"></span><span class="scenario-node">B</span><span class="scenario-edge"></span><span class="scenario-node">C</span><span class="scenario-edge"></span><span class="scenario-node">D</span></div></div>
    <div class="scenario-lane"><span class="scenario-lane__label">main</span><div class="scenario-history"><span class="scenario-node">A</span></div></div>
    <div class="scenario-lane"><span class="scenario-lane__label">fix</span><div class="scenario-history"><span class="scenario-node">A</span><span class="scenario-edge"></span><span class="scenario-node is-local">X</span></div></div>
    <div class="scenario-summary">X は<strong>自分だけの未共有コミット</strong>。作業ツリーは clean とする。</div>
  </div>
  <div class="scenario-arrow" aria-hidden="true">→</div>
  <div class="scenario-panel is-goal">
    <div class="scenario-panel__title">GOAL｜最新の上へ整列して共有</div>
    <div class="scenario-lane"><span class="scenario-lane__label">3つの付箋</span><div class="scenario-history"><span class="scenario-node">A</span><span class="scenario-edge"></span><span class="scenario-node">B</span><span class="scenario-edge"></span><span class="scenario-node">C</span><span class="scenario-edge"></span><span class="scenario-node">D</span><span class="scenario-edge"></span><span class="scenario-node is-local">X′</span></div></div>
    <div class="scenario-summary"><code>fix</code> を D の上へ rebase。<code>main</code> を FF し、最後に push。</div>
  </div>
</div>

<div class="tk concl">この手順が使えるのは、<strong>X が未共有</strong>で、作業ツリーが<strong> clean</strong>なとき。</div>

<!--
コマンドを出す前に、三つの付箋を指して前提をそろえます。origin/main は D、local main は A、fix は A から分かれた未共有の X です。ゴールは X の内容を D の上で X′ として作り直し、main と fix をそこへ進め、共有側へ送ることです。この前提が違えば同じ6コマンドは使えません。X が共有済みなら merge を検討し、作業ツリーが dirty なら先に commit または stash で退避します。
-->

---

# 確認 → 整列 → 共有を6手でつなぐ <Ico name="terminal" class="h1ico"/>

<div class="lead mt-2">前ページの状態だけを対象に、各コマンドを<strong>何のために実行するか</strong>で読みます。</div>

<ol class="command-sequence">
  <li><span class="command-sequence__no">1</span><div><code>git status</code><div class="command-sequence__why">fix 上か、未保存変更がないか確認</div></div></li>
  <li><span class="command-sequence__no">2</span><div><code>git fetch origin</code><div class="command-sequence__why">手元の origin/main を最新化</div></div></li>
  <li><span class="command-sequence__no">3</span><div><code>git rebase origin/main</code><div class="command-sequence__why">未共有 X を D の上で X′ に作り直す</div></div></li>
  <li><span class="command-sequence__no">4</span><div><code>git switch main</code><div class="command-sequence__why">main の付箋へ戻る</div></div></li>
  <li><span class="command-sequence__no">5</span><div><code>git merge --ff-only fix</code><div class="command-sequence__why">main を X′ まで安全に進める</div></div></li>
  <li><span class="command-sequence__no">6</span><div><code>git push origin main</code><div class="command-sequence__why">確認した一直線の履歴を共有する</div></div></li>
</ol>

<div class="note mt-3"><strong>1で dirty なら停止：</strong>まとまった変更は commit、未完なら <code>git stash push -u</code> で退避し、clean にしてから2へ。</div>

<div class="tk concl">暗記するのは6行ではなく、<strong>確認 → 比較 → 整列 → 共有</strong>の順序。</div>

<!--
1から6を一度に実行せず、各段階で結果を読みます。status で前提が違えば停止、fetch 後は log で origin/main の内容を確認します。rebase で conflict が出たら次章の手順へ進み、解消できなければ abort で開始前へ戻れます。`--ff-only` が停止した場合も強引に merge せず、履歴が本当に一直線か見直します。最後の push は、main が意図した X′ を指していることを status と log で確認してからです。
-->

---
layout: section
class: section chapter-slide
chapter: "06 · 復旧"
---

<div class="section__chno" aria-hidden="true">06</div>

<div class="section__eyebrow eyebrow">CHAPTER 06</div>

# 困ったとき ＆ <span class="grad">早見表</span>

<p class="section__lead">「あ、やばい」を「あ、これね」に変える。</p>

<!--
トラブル時に最初から「消す」操作へ行かない順序を扱います。status と log で現在地を記録し、作業中なら stash、共有済みの変更を打ち消すなら revert、見失った参照を探すなら reflog と目的を分けます。コンフリクトは故障ではなく、Git が自動で選べない差分です。続行と中止の両方を見せ、受講者が戻れる出口を持ったまま操作できるようにします。
-->

---

# 消す前に、退避・取り消し・救出 <Ico name="layers" class="h1ico"/>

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
<div class="row__body"><code>git revert COMMIT</code> <span class="muted">（逆向きの新コミットを作る）</span></div>
</div>

<div class="row accent-b rowline">
<div class="row__head"><span class="row__ico"><Ico name="branch"/></span><span class="row__title">履歴から救出</span></div>
<div class="row__body"><code>git reflog</code> → <code>git switch -c rescue COMMIT</code></div>
</div>

</div>

<div class="tk concl"><code>reset --hard</code> は最後の手段。<strong>先に状態を記録・退避</strong>する。</div>

<!--
上から「確認」「退避」「共有済み変更の取り消し」「参照履歴からの救出」です。stash は作業を隠すだけなので、戻す場所と目的をメモします。revert は元のコミットを消さず、逆向きの新しいコミットを作るため共有後に向きます。reflog は手元の参照移動履歴で、永久保証ではありません。見つけた COMMIT を直接いじらず、まず rescue ブランチを作って到達可能にしてから内容を確認します。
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
  <div class="note conflict-command">
    <span class="conflict-command__label"><Ico name="check"/><strong>続ける</strong></span>
    <span class="conflict-command__options"><code>git merge --continue</code><code>git rebase --continue</code></span>
  </div>
  <div class="note conflict-command">
    <span class="conflict-command__label"><Ico name="warning"/><strong>戻る</strong></span>
    <span class="conflict-command__options"><code>git merge --abort</code><code>git rebase --abort</code></span>
  </div>
</div>

<div class="tk concl">コンフリクトは故障ではない。<strong>自動で決められない差分</strong>を人が選ぶ。</div>

<!--
コンフリクトは Git が壊れた状態ではなく、同じ箇所の変更をどちらにするか自動判断できない状態です。最初に status で対象ファイルと、merge 中か rebase 中かを確認します。マーカーを機械的に消すのではなく、両方の意図を読み、完成形へ編集して add します。continue の前にテストと差分を確認し、判断できなければ abort で操作開始前へ戻ります。中止できること自体が安全策です。
-->

---

# 迷ったらまず使う10コマンド <Ico name="terminal" class="h1ico"/>

<div class="cols cols-2 mt-4">

<div>

| コマンド | 何をする |
|---|---|
| `git status` | いまの状態・ahead/behind |
| `git fetch origin` | 共有先の追跡情報を更新 |
| `git log --graph --oneline` | 現在地周辺の履歴を見る |
| `git diff A..B` | 2地点の差を見る |
| `git switch -c 新` | ブランチを作って移動 |

</div>

<div>

| コマンド | 何をする |
|---|---|
| `git merge --ff-only` | FF だけ許可 |
| `git rebase origin/main` | 未共有コミットを積み直す |
| `git push origin main` | 共有先へ送る |
| `git revert COMMIT` | 共有済み変更を打ち消す |
| <span class="gterm" data-term="reflog">`git reflog`</span> | HEAD の移動履歴を探す |

</div>

</div>

<div class="tk concl">困ったら <code>git status</code>。<strong>「いま、どこ?」</strong>に戻る。</div>

<!--
この表は便利コマンドの人気順ではなく、安全な判断順で選んだ10個です。まず status・fetch・log・diff で観測し、switch で作業場所を分けます。merge --ff-only と rebase は前提が合うときだけ使い、push 前に履歴を再確認します。共有済みの取り消しは revert、見失った参照は reflog です。`--all` まで見たい場合は log に追加できますが、最初は現在地周辺を読み切れる短い表示から始めます。
-->

---
layout: section
class: section chapter-slide
chapter: "07 · まとめ"
---

<div class="section__chno" aria-hidden="true">07</div>

<div class="section__eyebrow eyebrow">CHAPTER 07</div>

# まとめ ＆ <span class="grad">次の一歩</span>

<p class="section__lead">核をおさらいして、明日から動ける形に。</p>

<!--
最後に、デッキ全体を七つの判断軸へ圧縮します。コマンド名の一覧ではなく、コピーを作る、状態を置く、写真を残す、現在地を指す、観測する、合流する、復旧するという目的の順です。全部を記憶する必要はありません。迷ったらこの一覧から目的を選び、status と公式資料へ戻れることがゴールです。次のページでは、小さな練習と一次情報への導線を同じ画面に置きます。
-->

---

# 持ち帰る判断軸は7つ <Ico name="check" class="h1ico"/>

<div class="pillars mt-4">
  <div class="pillar"><span class="pillar__k">clone / fork</span><span class="pillar__d">手元の初回複製か、<strong>サーバー側の別コピー</strong>か</span></div>
  <div class="pillar"><span class="pillar__k">4 areas</span><span class="pillar__d">変更が<strong>どこに置かれているか</strong></span></div>
  <div class="pillar"><span class="pillar__k">commit</span><span class="pillar__d">比較と復旧の手掛かりになる<strong>スナップショット</strong></span></div>
  <div class="pillar"><span class="pillar__k">branch / HEAD</span><span class="pillar__d">履歴を指す付箋と<strong>現在地</strong></span></div>
  <div class="pillar"><span class="pillar__k">fetch / status</span><span class="pillar__d">作業を変えず<strong>比較対象と差を観測</strong></span></div>
  <div class="pillar"><span class="pillar__k">FF / merge / squash / rebase</span><span class="pillar__d">分岐、共有状況、<strong>残す履歴単位</strong>で選ぶ</span></div>
  <div class="pillar"><span class="pillar__k">stash / revert / reflog</span><span class="pillar__d">消す前に<strong>退避・取り消し・救出</strong></span></div>
</div>

<div class="tk concl">最初の一手はいつも同じ。<code>git status</code> で<strong>「いま、どこ？」</strong>を確かめる。</div>

<!--
七つを上から読みます。clone と fork はコピーを作る場所、4 areas は変更の置き場所、commit は写真、branch と HEAD は付箋と現在地です。fetch と status で観測し、FF・通常merge・squash・rebase は分岐、共有状況、残したい履歴単位で選びます。最後は消す前の復旧手段です。受講者には、自分が一番曖昧だった項目を一つ選んでもらい、隣の人へ30秒で説明できるか試してもらいます。
-->

---

# 明日は安全な1周＋一次情報 <Ico name="rocket" class="h1ico"/>

<div class="cols cols-2 mt-3">

<div class="scenario-panel is-goal">

### <Ico name="rocket"/> 小さな練習リポジトリで1周
1. <code>git switch -c practice</code>
2. 編集 → <code>add</code> → <code>commit</code>
3. <code>fetch</code> → <code>status</code> → <code>log --graph</code>
4. 未共有の practice だけで <code>rebase</code>

</div>

<div>
  <div class="source-list">
    <div class="source-item"><Ico name="book"/><div><a href="https://git-scm.com/book/ja/v2" target="_blank" rel="noopener">Pro Git 日本語版</a><small>概念を章ごとに読み直す公式 Book</small></div></div>
    <div class="source-item"><Ico name="terminal"/><div><a href="https://git-scm.com/docs" target="_blank" rel="noopener">Git Reference</a><small>clone から rebase までの仕様</small></div></div>
    <div class="source-item"><Ico name="branch"/><div><a href="https://docs.github.com/ja/pull-requests/collaborating-with-pull-requests/working-with-forks/about-permissions-and-visibility-of-forks" target="_blank" rel="noopener">GitHub Docs: forks</a><small>fork の権限と可視性</small></div></div>
    <div class="source-item"><Ico name="cloud"/><div><a href="https://learn.microsoft.com/ja-jp/azure/devops/repos/git/forks?view=azure-devops" target="_blank" rel="noopener">Azure Repos: forks</a><small>Azure DevOps での fork 運用</small></div></div>
  </div>
</div>

</div>

<div class="tk concl">練習は小さく、判断は一次情報で。<strong>地図があれば調べ直せる</strong>。</div>

<!--
明日は本番リポジトリではなく、失敗しても作り直せる練習用リポジトリで一周します。各コマンドの前後で status と log を取り、付箋がどこからどこへ動いたかを声に出して確認します。rebase は未共有の practice ブランチだけで試します。右側はすべて新規タブで開く公式資料です。疑問が出たら資料へ戻り、チーム固有のルールは対象リポジトリの CONTRIBUTING や運用文書を優先します。
-->

---
routeAlias: glossary
chapter: "付録 · 用語集"
foot: false
---

# 用語集｜迷った語から元のページへ戻れる <Ico name="book" class="h1ico"/>

<Glossary />

<!--
この用語集は試験用の暗記表ではなく、本文を読み直すための索引です。本文の点線付き用語をクリックして来た場合は該当項目が強調され、右上の「元のスライドに戻る」で読みかけのページへ帰れます。origin と origin/main、clone と fork、fetch と pull を隣り合わせで比較してください。発表時は全項目を読み上げず、質問が出た語だけを開きます。PDF では1ページの参照表として利用します。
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
最初に投げかけた「いま、どこ？」へ戻ります。受講者には、いまの変更が4つのエリアのどこにあり、HEAD と branch がどの commit を指し、共有側との差をどう確かめるかを一文で説明してもらいます。答えが曖昧でも、status、fetch、log、用語集、公式資料へ戻る順序が分かれば十分です。コマンドの丸暗記ではなく、観測してから選ぶ地図を持ち帰ってください。ありがとうございました。
-->
