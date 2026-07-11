<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNav } from '@slidev/client'
import {
  GLOSSARY,
  activeTerm,
  originPage,
  originTermOccurrence,
  returnFocusOccurrence,
  returnFocusTerm,
  termHits,
} from '../composables/glossary'

const nav = useNav()
const root = ref<HTMLElement>()
let clearTimer: ReturnType<typeof setTimeout> | undefined

function highlight() {
  if (!root.value || !activeTerm.value)
    return

  const target = root.value.querySelector<HTMLElement>(`#g-${activeTerm.value}`)
  if (!target || target.offsetParent === null)
    return

  root.value.querySelectorAll('.is-hit').forEach(element => element.classList.remove('is-hit'))
  void target.offsetWidth
  target.classList.add('is-hit')
  target.focus({ preventScroll: true })
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' })
  clearTimeout(clearTimer)
  clearTimer = setTimeout(() => target.classList.remove('is-hit'), 2600)
}

watch([activeTerm, termHits], async () => {
  if (!activeTerm.value)
    return
  await nextTick()
  requestAnimationFrame(() => requestAnimationFrame(highlight))
})

onMounted(async () => {
  if (!activeTerm.value)
    return
  await nextTick()
  requestAnimationFrame(highlight)
})

onBeforeUnmount(() => clearTimeout(clearTimer))

function back() {
  const page = originPage.value
  const term = activeTerm.value
  if (term) {
    returnFocusTerm.value = term
    returnFocusOccurrence.value = originTermOccurrence.value
  }
  activeTerm.value = null
  originPage.value = null
  originTermOccurrence.value = 0
  if (!page)
    return

  let popped = false
  const onPopState = () => {
    popped = true
  }
  window.addEventListener('popstate', onPopState, { once: true })
  window.history.back()
  window.setTimeout(() => {
    window.removeEventListener('popstate', onPopState)
    if (!popped && nav.currentSlideNo.value !== page)
      nav.go(page)
  }, 500)
}
</script>

<template>
  <div ref="root" class="gl">
    <button v-if="originPage" type="button" class="gl__back" @click="back">
      ← 元のスライドに戻る
    </button>

    <dl class="gl__grid">
      <div
        v-for="entry in GLOSSARY"
        :id="`g-${entry.id}`"
        :key="entry.id"
        class="gl__item"
        tabindex="-1"
      >
        <dt class="gl__term">
          {{ entry.term }}
          <span v-if="entry.en" class="gl__en">{{ entry.en }}</span>
        </dt>
        <dd class="gl__def">
          <span
            v-for="line in entry.short"
            :key="line"
            class="gl__def-line"
          >{{ line }}</span>
        </dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.gl { position: relative; margin-top: .2rem; }

.gl__back {
  position: absolute;
  top: -3.05rem;
  right: 0;
  cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--brand-a) 46%, var(--line));
  border-radius: .55rem;
  background: color-mix(in srgb, var(--brand-a) 12%, var(--bg-1));
  color: var(--ink);
  padding: .32rem .68rem;
  font-family: 'JetBrains Mono', monospace;
  font-size: .72rem;
  font-weight: 700;
}

.gl__back:hover { border-color: var(--brand-a); }
.gl__back:focus-visible { outline: 2px solid var(--brand-a); outline-offset: 3px; }

.gl__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: .42rem;
  margin: 0;
}

.gl__item {
  min-height: 4.35rem;
  border: 1px solid var(--line);
  border-radius: .65rem;
  background: var(--surface);
  box-shadow: var(--surface-shadow);
  padding: .48rem .62rem;
  transition: border-color .22s ease, background .22s ease, box-shadow .22s ease, transform .22s ease;
}
.gl__item:focus-visible { outline: 2px solid var(--brand-a); outline-offset: 2px; }

.gl__term {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: .12rem .4rem;
  color: #f4f6fb;
  font-size: .8rem;
  font-weight: 800;
  line-height: 1.22;
}

.gl__en {
  color: var(--brand-a);
  font-family: 'JetBrains Mono', monospace;
  font-size: .54rem;
  font-weight: 700;
}

.gl__def {
  margin: .2rem 0 0;
  color: var(--ink-soft);
  font-size: .63rem;
  line-height: 1.4;
}
.gl__def-line { display: block; white-space: nowrap; }

.gl__item.is-hit {
  border-color: var(--brand-a);
  background: color-mix(in srgb, var(--brand-a) 13%, var(--bg-1));
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--brand-a) 70%, transparent), 0 12px 28px -18px var(--brand-a);
  animation: gl-pulse .85s cubic-bezier(.22, 1, .36, 1);
}

@keyframes gl-pulse {
  0% { transform: scale(1); }
  30% { transform: scale(1.025); }
  100% { transform: scale(1); }
}

@media (prefers-reduced-motion: reduce) {
  .gl__back,
  .gl__item { transition: none; }
  .gl__item.is-hit { animation: none; }
}
</style>
