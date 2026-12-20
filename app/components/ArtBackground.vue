<script setup lang="ts">
// Global ambient background.
//
// The base layer is a Vue Bits "Color Bends" shader (see ./ColorBends.vue),
// left interactive with the cursor. It sits at z-index -2 so the per-post
// particle layers (ArtDots / ArtPlum) show through on top of it.
import { isDark as dark } from '~/logics'

const reduced = usePreferredReducedMotion()

// Catherine pink palette: candy pink in light mode, neon magenta on black in dark.
const colors = computed(() => (dark.value ? ['#ff2fa8', '#9c1264', '#fd6bfe'] : ['#ff5ccf', '#fd6bfe', '#ffa6ea']))
const intensity = computed(() => (dark.value ? 0.55 : 0.9))
</script>

<template>
  <div class="art-bg" aria-hidden="true">
    <ColorBends
      :key="dark ? 'dark' : 'light'"
      class="art-bg__bends"
      :colors="colors"
      :speed="0.2"
      :scale="1"
      :frequency="1"
      :warp-strength="1"
      :mouse-influence="1"
      :parallax="0.5"
      :noise="0.15"
      :rotation="90"
      :iterations="1"
      :intensity="intensity"
      :band-width="6"
      :fade-top="0.75"
      :paused="reduced === 'reduce'"
    />
    <div class="art-bg__halftone" />
    <div class="art-bg__stripes" />
    <div class="art-bg__grain" />
    <span class="art-bg__pop art-bg__pop--a">♥</span>
    <span class="art-bg__pop art-bg__pop--b">♥</span>
    <span class="art-bg__pop art-bg__pop--c">×</span>
  </div>
</template>

<style scoped>
.art-bg {
  position: fixed;
  inset: 0;
  z-index: -2;
  overflow: hidden;
  pointer-events: none;
}

.art-bg__bends {
  position: absolute;
  inset: 0;
}

/* Light theme: soft candy-pink base with drifting bokeh, shader kept subtle. */
html:not(.dark) .art-bg {
  background:
    radial-gradient(50% 46% at 14% 18%, #ffd4f1 0%, transparent 72%),
    radial-gradient(52% 48% at 86% 26%, #ffe0f8 0%, transparent 72%),
    radial-gradient(62% 56% at 52% 100%, #ffdff7 0%, transparent 72%), #fff6fb;
}

html:not(.dark) .art-bg::before {
  content: '';
  position: absolute;
  inset: -18%;
  background:
    radial-gradient(34% 34% at 28% 32%, rgb(253 107 254 / 0.24), transparent 70%),
    radial-gradient(36% 36% at 74% 62%, rgb(239 24 137 / 0.18), transparent 70%),
    radial-gradient(30% 30% at 52% 18%, rgb(255 158 228 / 0.22), transparent 70%);
  filter: blur(18px);
  animation: art-light-drift 16s ease-in-out infinite alternate;
}

html:not(.dark) .art-bg__bends {
  opacity: 0.55;
}

@keyframes art-light-drift {
  from {
    transform: translate3d(-2%, -1%, 0) scale(1);
  }
  to {
    transform: translate3d(2%, 2%, 0) scale(1.06);
  }
}

/* Comic halftone dots, fading toward the content column. */
.art-bg__halftone {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(color-mix(in srgb, var(--c-accent) 55%, transparent) 1.1px, transparent 1.3px);
  background-size: 15px 15px;
  opacity: 0.22;
  mask-image: linear-gradient(115deg, black, transparent 42%, transparent 68%, black);
  -webkit-mask-image: linear-gradient(115deg, black, transparent 42%, transparent 68%, black);
}

/* Slanted ink hatching along the edges. */
.art-bg__stripes {
  position: absolute;
  inset: 0;
  background-image: repeating-linear-gradient(
    -55deg,
    color-mix(in srgb, var(--c-accent) 35%, transparent) 0 1.5px,
    transparent 1.5px 14px
  );
  opacity: 0.13;
  mask-image:
    linear-gradient(90deg, black 0%, transparent 16%, transparent 84%, black 100%),
    linear-gradient(180deg, black 0%, transparent 22%, transparent 80%, black 100%);
  mask-composite: intersect;
  -webkit-mask-image:
    linear-gradient(90deg, black 0%, transparent 16%, transparent 84%, black 100%),
    linear-gradient(180deg, black 0%, transparent 22%, transparent 80%, black 100%);
  -webkit-mask-composite: source-in;
}

/* Fine grain to break the digital flatness of pure gradients. */
.art-bg__grain {
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 140px 140px;
  opacity: 0.05;
}

html.dark .art-bg__grain {
  opacity: 0.065;
}

html.dark .art-bg__halftone {
  opacity: 0.28;
}

html.dark .art-bg__stripes {
  opacity: 0.16;
}

html:not(.dark) .art-bg__halftone {
  opacity: 0.14;
}

html:not(.dark) .art-bg__stripes {
  opacity: 0.08;
}

/* Floating sticker doodles for depth. */
.art-bg__pop {
  position: absolute;
  font-family: 'Permanent Marker', 'Bangers', cursive;
  line-height: 1;
  color: transparent;
  -webkit-text-stroke: 2px color-mix(in srgb, var(--c-accent) 55%, transparent);
  opacity: 0.32;
  filter: drop-shadow(4px 4px 0 color-mix(in srgb, var(--c-accent-2) 35%, transparent));
  animation: art-pop-float 9s ease-in-out infinite alternate;
}

.art-bg__pop--a {
  top: 14%;
  right: 6%;
  font-size: clamp(4rem, 10vw, 9rem);
  transform: rotate(14deg);
}

.art-bg__pop--b {
  bottom: 9%;
  right: 22%;
  font-size: clamp(2.5rem, 6vw, 5rem);
  transform: rotate(-16deg);
  animation-delay: -3s;
}

.art-bg__pop--c {
  top: 42%;
  left: 3%;
  font-size: clamp(3rem, 7vw, 6rem);
  transform: rotate(10deg);
  animation-delay: -6s;
}

@keyframes art-pop-float {
  from {
    translate: 0 0;
  }
  to {
    translate: 0 -14px;
  }
}

@media (max-width: 768px) {
  .art-bg__pop--b {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .art-bg__pop,
  html:not(.dark) .art-bg::before {
    animation: none;
  }
}

@media print {
  .art-bg {
    display: none;
  }
}
</style>
