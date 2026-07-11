<script setup lang="ts">
import { computed } from 'vue'
import { useNav } from '@slidev/client'

const nav = useNav()

const chapter = computed(() => {
  for (let index = nav.currentPage.value - 1; index >= 0; index -= 1) {
    const value = nav.slides.value[index]?.meta.slide?.frontmatter.chapter
    if (typeof value === 'string' && value.length > 0)
      return value
  }

  return '導入'
})

const progress = computed(() => `${(nav.currentPage.value / nav.total.value) * 100}%`)
const pad = (value: number) => String(value).padStart(2, '0')
</script>

<template>
  <div
    v-if="nav.currentPage.value > 1 && nav.currentPage.value < nav.total.value"
    class="deck-chrome"
    aria-hidden="true"
  >
    <div class="deck-chrome__rail">
      <span :style="{ width: progress }" />
    </div>

    <footer class="deck-chrome__footer">
      <span class="deck-chrome__chapter">{{ chapter }}</span>
      <span class="deck-chrome__page">
        {{ pad(nav.currentPage.value) }}
        <span>/</span>
        {{ pad(nav.total.value) }}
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
  background: var(--brand-a);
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
