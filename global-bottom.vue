<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import { useNav } from '@slidev/client'
import {
  activeTerm,
  originPage,
  originTermOccurrence,
  returnFocusOccurrence,
  returnFocusTerm,
  TERM_IDS,
  termHits,
} from './composables/glossary'

const nav = useNav()
let termObserver: MutationObserver | undefined

function glossaryPage() {
  return nav.slides.value.find(
    slide => slide.meta.slide?.frontmatter.routeAlias === 'glossary',
  )?.no
}

async function jumpToGlossary(term: string, occurrence: number) {
  const page = glossaryPage()
  if (!page)
    return

  const current = nav.currentSlideNo.value
  if (current !== page)
    originPage.value = current
  originTermOccurrence.value = occurrence
  activeTerm.value = term
  termHits.value += 1
  await nav.go('glossary')
}

function termFromEvent(event: Event) {
  const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('.gterm')
  const id = target?.dataset.term
  if (!target || !id || !TERM_IDS.has(id))
    return null

  const scope = target.closest('.slidev-layout')
  const occurrences = scope
    ? [...scope.querySelectorAll<HTMLElement>(`.gterm[data-term="${id}"]`)]
    : [target]
  return { id, occurrence: Math.max(0, occurrences.indexOf(target)) }
}

function onClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0)
    return
  const target = termFromEvent(event)
  if (!target)
    return
  event.preventDefault()
  event.stopPropagation()
  jumpToGlossary(target.id, target.occurrence)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Enter' && event.key !== ' ')
    return
  const target = termFromEvent(event)
  if (!target)
    return
  event.preventDefault()
  event.stopPropagation()
  jumpToGlossary(target.id, target.occurrence)
}

function decorateTerms() {
  document.querySelectorAll<HTMLElement>('.gterm:not([data-glossary-ready])').forEach((element) => {
    element.dataset.glossaryReady = 'true'
    element.setAttribute('role', 'link')
    element.setAttribute('tabindex', '0')
    const label = element.textContent?.trim()
    if (label)
      element.setAttribute('aria-label', `${label}（用語集へ移動）`)
  })
}

function restoreTermFocus(attempt = 0) {
  const term = returnFocusTerm.value
  if (!term)
    return

  const targets = document.querySelectorAll<HTMLElement>(
    `.slidev-page-${nav.currentSlideNo.value} .gterm[data-term="${term}"]`,
  )
  const target = targets[returnFocusOccurrence.value] ?? targets[0]
  if (target && target.offsetParent !== null) {
    target.focus({ preventScroll: true })
    returnFocusTerm.value = null
    returnFocusOccurrence.value = 0
    return
  }

  if (attempt < 12)
    requestAnimationFrame(() => restoreTermFocus(attempt + 1))
  else {
    returnFocusTerm.value = null
    returnFocusOccurrence.value = 0
  }
}

onMounted(() => {
  document.addEventListener('click', onClick, true)
  document.addEventListener('keydown', onKeydown, true)
  termObserver = new MutationObserver(() => {
    decorateTerms()
    restoreTermFocus()
  })
  termObserver.observe(document.body, { childList: true, subtree: true })
  nextTick(() => {
    decorateTerms()
    restoreTermFocus()
  })
})

watch(() => nav.currentSlideNo.value, () => nextTick(() => {
  decorateTerms()
  restoreTermFocus()
}))

onBeforeUnmount(() => {
  document.removeEventListener('click', onClick, true)
  document.removeEventListener('keydown', onKeydown, true)
  termObserver?.disconnect()
})

const chapter = computed(() => {
  for (let index = nav.currentSlideNo.value - 1; index >= 0; index -= 1) {
    const value = nav.slides.value[index]?.meta.slide?.frontmatter.chapter
    if (typeof value === 'string' && value.length > 0)
      return value
  }

  return '導入'
})

const progress = computed(() => `${(nav.currentSlideNo.value / nav.slides.value.length) * 100}%`)
const pad = (value: number) => String(value).padStart(2, '0')
const currentSlide = computed(() => nav.slides.value[nav.currentSlideNo.value - 1])
const hideChrome = computed(() => (
  nav.currentSlideNo.value === 1
  || nav.currentSlideNo.value === nav.slides.value.length
  || currentSlide.value?.meta.slide?.frontmatter.foot === false
))
</script>

<template>
  <div
    v-if="!hideChrome"
    class="deck-chrome"
    aria-hidden="true"
  >
    <div class="deck-chrome__rail">
      <span :style="{ width: progress }" />
    </div>

    <footer class="deck-chrome__footer">
      <span class="deck-chrome__chapter">{{ chapter }}</span>
      <span class="deck-chrome__page">
        {{ pad(nav.currentSlideNo.value) }}
        <span>/</span>
        {{ pad(nav.slides.value.length) }}
      </span>
    </footer>
  </div>
</template>

<style scoped>
.deck-chrome {
  pointer-events: none;
  position: absolute;
  inset: 0;
  z-index: 20;
  font-family: 'JetBrains Mono', monospace;
}

.deck-chrome__rail {
  position: absolute;
  inset: 0 0 auto;
  height: 3px;
  background: rgba(255, 255, 255, .07);
}

.deck-chrome__rail span {
  display: block;
  height: 100%;
  background: var(--brand-grad);
}

.deck-chrome__footer {
  position: absolute;
  right: 2.35rem;
  bottom: 1rem;
  left: 3rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--muted);
  font-size: .63rem;
  font-weight: 700;
  letter-spacing: .08em;
}

.deck-chrome__chapter {
  color: var(--ink-soft);
}

.deck-chrome__page {
  display: flex;
  gap: .34rem;
}

.deck-chrome__page > span {
  color: color-mix(in srgb, var(--muted) 55%, transparent);
}
</style>
