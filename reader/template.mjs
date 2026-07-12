function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function deckHref(number, routerMode) {
  return routerMode === 'hash' ? `../#/${number}` : `../${number}`
}

function renderBlock(block) {
  if (block.type === 'heading')
    return `<h4>${escapeHtml(block.text)}</h4>`
  if (block.type === 'paragraph')
    return `<p>${escapeHtml(block.text)}</p>`
  if (block.type === 'caption')
    return `<p class="reader-blocks__caption">${escapeHtml(block.text)}</p>`
  if (block.type === 'quote')
    return `<blockquote>${escapeHtml(block.text)}</blockquote>`
  if (block.type === 'takeaway')
    return `<aside class="reader-blocks__takeaway"><strong>結論</strong><span>${escapeHtml(block.text)}</span></aside>`
  if (block.type === 'code')
    return `<pre><code>${escapeHtml(block.text)}</code></pre>`
  if (block.type === 'list') {
    const tag = block.ordered ? 'ol' : 'ul'
    return `<${tag}>${block.items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</${tag}>`
  }
  if (block.type === 'table') {
    const [head = [], ...body] = block.rows
    return `
      <div class="reader-table" role="region" aria-label="スライド内の表" tabindex="0">
        <table>
          <thead><tr>${head.map(cell => `<th scope="col">${escapeHtml(cell)}</th>`).join('')}</tr></thead>
          <tbody>${body.map(row => `<tr>${row.map(cell => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>`
  }
  return ''
}

function renderSources(slide) {
  if (!slide.links.length)
    return '<p class="reader-sources__empty">このスライドに外部出典はありません。</p>'

  return `
    <ul class="reader-sources__list">
      ${slide.links.map(link => `
        <li>
          <a href="${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer">
            ${escapeHtml(link.label)}
            <span class="reader-new-tab">（新しいタブ）</span>
          </a>
        </li>`).join('')}
    </ul>`
}

function renderToc(slides) {
  return slides.map(slide => `
    <li data-reader-toc-item="${slide.number}" data-reader-search="${escapeHtml(slide.search)}">
      <a href="#slide-${slide.number}">
        <span class="reader-toc__number">${String(slide.number).padStart(2, '0')}</span>
        <span class="reader-toc__copy">
          <strong>${escapeHtml(slide.title)}</strong>
          <small>${escapeHtml(slide.chapter)}</small>
        </span>
      </a>
    </li>`).join('')
}

function renderSlide(slide, slideCount, routerMode) {
  const number = String(slide.number).padStart(2, '0')
  const note = slide.note
    ? `<p class="reader-note">${escapeHtml(slide.note)}</p>`
    : '<p class="reader-note reader-note--empty">このbuildには登壇者ノートが含まれていません。</p>'
  const blocks = slide.blocks.length
    ? `
      <section class="reader-blocks" aria-labelledby="reader-blocks-${slide.number}">
        <h3 id="reader-blocks-${slide.number}">スライド内の要点</h3>
        <div class="reader-blocks__content">${slide.blocks.map(renderBlock).join('')}</div>
      </section>`
    : ''

  return `
    <article
      id="slide-${slide.number}"
      class="reader-slide"
      data-reader-slide="${slide.number}"
      data-reader-search="${escapeHtml(slide.search)}"
      tabindex="-1"
      aria-labelledby="reader-slide-title-${slide.number}"
    >
      <header class="reader-slide__header">
        <div>
          <p class="reader-slide__meta">SLIDE ${number} / ${String(slideCount).padStart(2, '0')} · ${escapeHtml(slide.chapter)}</p>
          <h2 id="reader-slide-title-${slide.number}">${escapeHtml(slide.title)}</h2>
        </div>
        <a
          class="reader-slide__deck-link"
          href="${deckHref(slide.number, routerMode)}"
          target="_blank"
          rel="noopener"
        >
          投影スライドで見る
          <span class="reader-new-tab">（新しいタブ）</span>
        </a>
      </header>

      <div class="reader-slide__grid">
        <figure class="reader-slide__figure">
          <a href="${deckHref(slide.number, routerMode)}" target="_blank" rel="noopener">
            <img
              src="./${escapeHtml(slide.thumbnail)}"
              alt="スライド${slide.number}「${escapeHtml(slide.title)}」の投影イメージ"
              width="980"
              height="552"
              loading="${slide.number === 1 ? 'eager' : 'lazy'}"
              decoding="async"
            >
          </a>
          <figcaption>図や配置を確認するときは画像を選び、投影スライドを新しいタブで開けます。</figcaption>
        </figure>

        <div class="reader-slide__body">
          <section class="reader-note-wrap" aria-labelledby="reader-note-${slide.number}">
            <h3 id="reader-note-${slide.number}">補足</h3>
            ${note}
          </section>
          ${blocks}
          <section class="reader-sources" aria-labelledby="reader-sources-${slide.number}">
            <h3 id="reader-sources-${slide.number}">出典</h3>
            ${renderSources(slide)}
          </section>
        </div>
      </div>
    </article>`
}

export function renderReader({
  title,
  description,
  slides,
  routerMode = 'history',
}) {
  const slideCount = slides.length
  const chapterCount = new Set(slides.map(slide => slide.chapter)).size
  return `<!doctype html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#07080d">
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="robots" content="index,follow">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapeHtml(title)} · Reader">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:image" content="./thumbnails/slide-01.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="./">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;800;900&family=JetBrains+Mono:wght@500;700;800&display=swap">
  <link rel="stylesheet" href="./reader.css">
  <script type="module" src="./reader.js"></script>
  <title>${escapeHtml(title)} · Reader</title>
</head>
<body>
  <a class="reader-skip" href="#reader-main">本文へ移動</a>

  <header class="reader-top">
    <a class="reader-brand" href="#reader-main" aria-label="${escapeHtml(title)} Readerの先頭へ">
      <svg class="reader-brand__mark" viewBox="0 0 42 42" aria-hidden="true">
        <path d="M27 5v32M27 18c-8 0-12 4-12 10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="27" cy="7" r="4"/><circle cx="27" cy="21" r="4"/><circle cx="15" cy="30" r="4"/>
      </svg>
      <span>
        <strong>${escapeHtml(title)}</strong>
        <small>MOBILE READER</small>
      </span>
    </a>
    <nav class="reader-top__links" aria-label="表示を切り替える">
      <a href="../">スライドで見る</a>
    </nav>
  </header>

  <div class="reader-shell">
    <aside class="reader-rail" aria-label="Readerの目次">
      <details class="reader-toc" open>
        <summary>目次と検索</summary>
        <div class="reader-toc__body">
          <div class="reader-search">
            <label for="reader-search">見出し・補足・出典を検索</label>
            <div class="reader-search__control">
              <input id="reader-search" type="search" inputmode="search" autocomplete="off" enterkeyhint="search">
              <button type="button" data-reader-search-clear>クリア</button>
            </div>
            <p data-reader-search-status aria-live="polite">${slideCount}件を表示</p>
          </div>
          <nav aria-label="全スライドの目次">
            <ol class="reader-toc__list">${renderToc(slides)}</ol>
          </nav>
          <p class="reader-toc__empty" data-reader-search-empty hidden>一致するスライドはありません。</p>
        </div>
      </details>
    </aside>

    <main id="reader-main" tabindex="-1">
      <section class="reader-intro" aria-labelledby="reader-title">
        <p class="reader-intro__series">JOJO SERIES #02 · GIT BASICS</p>
        <h1 id="reader-title">
          <span class="reader-intro__title">${escapeHtml(title)}</span>
          <span class="reader-intro__mode">Reader</span>
        </h1>
        <p class="reader-intro__lead">${escapeHtml(description)}</p>
        <dl class="reader-intro__facts">
          <div><dt>スライド</dt><dd>${slideCount}枚</dd></div>
          <div><dt>章</dt><dd>${chapterCount}区分</dd></div>
          <div><dt>用途</dt><dd>スマートフォン・検索・印刷</dd></div>
        </dl>
        <p class="reader-intro__notice">このページの補足は、公開用の登壇者ノートから自動生成しています。投影時の図と短い結論は画像で、背景や例外は本文で確認できます。</p>
      </section>

      <div data-reader-results>
        ${slides.map(slide => renderSlide(slide, slideCount, routerMode)).join('')}
      </div>
      <p class="reader-results-empty" data-reader-results-empty hidden>検索条件に一致する本文はありません。</p>
    </main>
  </div>

  <footer class="reader-footer">
    <p>生成元: <code>slides.md</code>、実レンダリング、公開登壇者ノート</p>
    <a href="#reader-main">先頭へ戻る</a>
  </footer>
</body>
</html>
`
}
