<template>
  <div class="gb">
    <span class="gb-page"><SlideCurrentNo /> <span class="gb-sep">/</span> <SlidesTotal /></span>
  </div>
</template>

<style scoped>
.gb { position: absolute; inset: 0; pointer-events: none; }
.gb-page {
  position: absolute; right: 16px; bottom: 11px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px; letter-spacing: .12em;
  color: rgba(180, 190, 210, .45);
}
.gb-sep { opacity: .5; margin: 0 1px; }
</style>
