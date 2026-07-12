const searchInput = document.querySelector('#reader-search')
const clearButton = document.querySelector('[data-reader-search-clear]')
const searchStatus = document.querySelector('[data-reader-search-status]')
const searchEmpty = document.querySelector('[data-reader-search-empty]')
const resultsEmpty = document.querySelector('[data-reader-results-empty]')
const toc = document.querySelector('.reader-toc')
const slides = [...document.querySelectorAll('[data-reader-slide]')]
const tocItems = [...document.querySelectorAll('[data-reader-toc-item]')]

document.documentElement.classList.add('reader-enhanced')

if (window.matchMedia('(max-width: 899px)').matches)
  toc?.removeAttribute('open')

function normalize(value) {
  return value.normalize('NFKC').toLocaleLowerCase('ja').replace(/\s+/g, ' ').trim()
}

function updateSearch({ updateUrl = true } = {}) {
  if (!(searchInput instanceof HTMLInputElement))
    return

  const query = normalize(searchInput.value)
  let visible = 0
  slides.forEach((slide) => {
    const matches = !query || normalize(slide.dataset.readerSearch ?? '').includes(query)
    slide.hidden = !matches
    if (matches)
      visible += 1
  })
  tocItems.forEach((item) => {
    item.hidden = Boolean(query)
      && !normalize(item.dataset.readerSearch ?? '').includes(query)
  })

  if (searchStatus)
    searchStatus.textContent = query ? `${visible} / ${slides.length}件が一致` : `${slides.length}件を表示`
  if (searchEmpty instanceof HTMLElement)
    searchEmpty.hidden = visible > 0
  if (resultsEmpty instanceof HTMLElement)
    resultsEmpty.hidden = visible > 0
  if (clearButton instanceof HTMLButtonElement)
    clearButton.disabled = !query

  if (updateUrl) {
    const url = new URL(location.href)
    if (searchInput.value.trim())
      url.searchParams.set('q', searchInput.value.trim())
    else
      url.searchParams.delete('q')
    history.replaceState(history.state, '', url)
  }
}

function focusHashTarget() {
  if (!/^#slide-\d+$/.test(location.hash))
    return
  const target = document.getElementById(location.hash.slice(1))
  if (target instanceof HTMLElement && !target.hidden)
    target.focus({ preventScroll: true })
}

if (searchInput instanceof HTMLInputElement) {
  const initialQuery = new URL(location.href).searchParams.get('q')
  if (initialQuery)
    searchInput.value = initialQuery
  searchInput.addEventListener('input', () => updateSearch())
}

clearButton?.addEventListener('click', () => {
  if (!(searchInput instanceof HTMLInputElement))
    return
  searchInput.value = ''
  updateSearch()
  searchInput.focus()
})

document.querySelectorAll('.reader-toc__list a').forEach((link) => {
  link.addEventListener('click', () => {
    if (window.matchMedia('(max-width: 899px)').matches)
      toc?.removeAttribute('open')
    window.setTimeout(focusHashTarget)
  })
})

window.addEventListener('hashchange', focusHashTarget)
updateSearch({ updateUrl: false })
