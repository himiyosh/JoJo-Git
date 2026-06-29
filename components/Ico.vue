<script setup lang="ts">
// Cohesive inline-SVG line-icon set (24px grid, stroke-based, inherits currentColor).
// Drops into brand-tinted icon tiles (.row__ico, card headings, h1ico) in place of emoji.
// Auto-imported by Slidev; usable in slides.md and components.
const icons: Record<string, string> = {
  // --- git core ---
  commit: "<circle cx='12' cy='12' r='3'/><path d='M12 3v6M12 15v6'/>",
  branch: "<circle cx='6' cy='5' r='2.2'/><circle cx='6' cy='19' r='2.2'/><circle cx='18' cy='7.5' r='2.2'/><path d='M6 7.2v9.6M8.1 6.4A8 8 0 0 1 16 9.4'/><path d='M16 9.6c0 3.6-3.4 4.4-6 5'/>",
  merge: "<circle cx='6' cy='5' r='2.2'/><circle cx='6' cy='19' r='2.2'/><circle cx='18' cy='12' r='2.2'/><path d='M6 7.2v9.6M8.1 18.2A8 8 0 0 0 15.8 13'/>",
  rebase: "<circle cx='6' cy='5' r='2.1'/><circle cx='12' cy='5' r='2.1'/><circle cx='12' cy='19' r='2.1'/><path d='M8.1 5h1.8M12 7.1v9.8'/><path d='M16.5 12l3 3 3-3' transform='translate(-2 1)'/><path d='M20.5 8.5v6'/>",
  bookmark: "<path d='M7 4h10a1 1 0 0 1 1 1v15l-6-3.5L6 20V5a1 1 0 0 1 1-1z'/>",
  camera: "<rect x='3.5' y='7' width='17' height='12.5' rx='2.2'/><path d='M9 7l1.4-2.5h3.2L15 7'/><circle cx='12' cy='13.2' r='3.1'/>",
  pin: "<path d='M12 21v-7'/><path d='M8 4h8l-1 5 2.5 2v1.5h-11V11L9 9z'/>",
  cloud: "<path d='M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9.5 3.7 3.7 0 0 1 16.5 18z'/>",
  download: "<path d='M12 3v10M8 9.5l4 4 4-4'/><path d='M5 20h14'/>",
  upload: "<path d='M12 21V11M8 14.5l4-4 4 4'/><path d='M5 4h14'/>",
  map: "<path d='M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4z'/><path d='M9 4v14M15 6v14'/>",
  diverge: "<circle cx='6' cy='5' r='2.1'/><circle cx='18' cy='5' r='2.1'/><circle cx='12' cy='19' r='2.1'/><path d='M7.4 6.6 12 17M16.6 6.6 12 17'/>",
  conflict: "<path d='M12 4 2.6 20.2h18.8z'/><path d='M9.4 9.5 12 12.1m0 0 2.6 2.6M12 12.1 14.6 9.5M12 12.1 9.4 14.7'/>",
  // --- generic ---
  target: "<circle cx='12' cy='12' r='8'/><circle cx='12' cy='12' r='4.6'/><circle cx='12' cy='12' r='1.3'/>",
  gift: "<rect x='4.5' y='9' width='15' height='4' rx='1'/><path d='M5.7 13v7.3a.5.5 0 0 0 .5.5h11.6a.5.5 0 0 0 .5-.5V13'/><path d='M12 9v11.8'/><path d='M12 9C12 6.2 10.6 4.5 9 4.5 7.6 4.5 6.6 5.6 6.6 7 6.6 8.4 8 9 12 9ZM12 9c0-2.8 1.4-4.5 3-4.5 1.4 0 2.4 1.1 2.4 2.5C17.4 8.4 16 9 12 9Z'/>",
  help: "<circle cx='12' cy='12' r='8.4'/><path d='M9.6 9.6a2.5 2.5 0 0 1 4.9.7c0 1.7-2.5 2.1-2.5 3.9'/><path d='M12 17.4v.1'/>",
  warning: "<path d='M12 4 2.6 20.2h18.8z'/><path d='M12 10v4.6'/><path d='M12 17.6v.2'/>",
  search: "<circle cx='11' cy='11' r='6'/><path d='m20 20-4.4-4.4'/>",
  check: "<circle cx='12' cy='12' r='8.4'/><path d='m8.4 12.2 2.5 2.5 4.7-5.4'/>",
  book: "<path d='M4 5.4A2 2 0 0 1 6 4h6v15.5H6a2 2 0 0 0-2 1.5z'/><path d='M20 5.4A2 2 0 0 0 18 4h-6v15.5h6a2 2 0 0 1 2 1.5z'/>",
  rocket: "<path d='M12 3c2.9 1.6 4.8 4.5 4.8 8 0 1.5-.4 2.9-1 4.1H8.2c-.6-1.2-1-2.6-1-4.1 0-3.5 1.9-6.4 4.8-8Z'/><circle cx='12' cy='9.8' r='1.7'/><path d='M8.6 16.5c-1.4.6-2.3 2-2.3 3.5 1.5 0 2.9-.9 3.5-2.3M15.4 16.5c1.4.6 2.3 2 2.3 3.5-1.5 0-2.9-.9-3.5-2.3'/>",
  bulb: "<path d='M9.2 18h5.6M10 21h4'/><path d='M12 3a6 6 0 0 0-4 10.4c.8.7 1.2 1.4 1.2 2.3v.3h5.6v-.3c0-.9.4-1.6 1.2-2.3A6 6 0 0 0 12 3Z'/>",
  swap: "<path d='M7 8.5h12l-3.4-3.4M7 8.5l3.4 3.4M17 15.5H5l3.4 3.4M17 15.5l-3.4-3.4'/>",
  scales: "<path d='M12 4v16M8 20.5h8'/><path d='M5 7.5 12 6l7 1.5'/><path d='M5 7.5 2.6 13a3 3 0 0 0 4.8 0z'/><path d='M19 7.5 16.6 13a3 3 0 0 0 4.8 0z'/>",
  compass: "<circle cx='12' cy='12' r='9'/><path d='M16.2 7.8 13.4 13.4 7.8 16.2 10.6 10.6z'/>",
  check2: "<path d='m4 12 5 5 11-11'/>",
  terminal: "<rect x='3.5' y='5' width='17' height='14' rx='2'/><path d='m7 9.5 3 2.5-3 2.5M12.5 15h5'/>",
  thumbsup: "<path d='M7 11v8.5H4.6a1 1 0 0 1-1-1V12a1 1 0 0 1 1-1Z'/><path d='M7 11 11 4.2a1.9 1.9 0 0 1 2 1.5l-.7 4.1h6.2a1.9 1.9 0 0 1 1.9 2.3l-1.2 5.8A2 2 0 0 1 17.3 19.5H7'/>",
  layers: "<path d='M12 3 3 8l9 5 9-5z'/><path d='m3.2 12.6 8.8 4.9 8.8-4.9'/>",
}
const props = defineProps<{ name: string; size?: number | string }>()
const dim = (s?: number | string) => (s == null ? undefined : (typeof s === 'number' ? s + 'px' : s))
</script>

<template>
  <svg
    class="ico"
    :class="`ico--${name}`"
    :style="size ? { width: dim(size), height: dim(size) } : undefined"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    role="img"
    v-html="icons[name] || ''"
  />
</template>

<style scoped>
.ico { width: 1em; height: 1em; display: inline-block; vertical-align: -0.14em; flex: none; }
</style>
