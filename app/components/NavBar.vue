<script setup lang="ts">
import SvgAvatar from './icons/SvgAvatar.vue'

function toTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}

const { y: scroll } = useWindowScroll()
</script>

<template>
  <header class="header z-40">
    <!--
          The signature and the search trigger share one fixed cluster so both
          stay pinned to the top-left corner while the page scrolls.
        -->
    <div class="brand">
      <NuxtLink class="logo select-none outline-none" to="/" focusable="false">
        <SvgAvatar />
      </NuxtLink>
      <div class="brand-search" print:hidden>
        <LocalSearch />
      </div>
    </div>
    <button
      class="to-top"
      title="Scroll to top"
      fixed
      right-3
      bottom-3
      w-10
      h-10
      hover:op100
      rounded-full
      hover-bg-hex-8883
      transition
      duration-300
      z-100
      print:hidden
      :class="scroll > 300 ? 'op30' : 'op0! pointer-events-none'"
      @click="toTop()"
    >
      <div i-ri-arrow-up-line />
    </button>
    <nav class="nav">
      <div class="spacer" print:hidden />
      <div class="right" print:op0>
        <NuxtLink to="/posts" title="Blog/博客">
          <span class="lt-md:hidden">Blog/博客</span>
          <div i-cib-micro-blog md:hidden />
        </NuxtLink>
        <NuxtLink to="/projects" title="Tools/工具合集">
          <span class="lt-md:hidden">Tools/工具合集</span>
          <div i-ri-lightbulb-line md:hidden />
        </NuxtLink>
        <NuxtLink to="/lpd" title="Launchpad">
          <span class="gradient-text" lt-md:hidden>Launchpad</span>
          <div i-material-symbols-grid-on-sharp md:hidden />
        </NuxtLink>
        <NuxtLink to="/games" title="Game History/游戏历程">
          <span lt-md:hidden>Game History/游戏历程</span>
          <div i-solar-gameboy-linear md:hidden />
        </NuxtLink>
        <NuxtLink to="/waifus" title="Waifus/老婆列表">
          <span lt-md:hidden>Waifus/老婆列表</span>
          <div i-icon-park-outline-girl md:hidden />
        </NuxtLink>
        <a href="https://github.com/Vincent-the-gamer" target="_blank" title="GitHub" class="lt-md:hidden">
          <div i-uil-github-alt />
        </a>
        <ToggleTheme />
      </div>
    </nav>
  </header>
</template>

<style scoped>
.header h1 {
  margin-bottom: 0;
}

/*
 * Signature + search trigger, pinned together. The SVG inside the logo is a
 * 98×27 signature, so the box is as wide as the signature itself: the flex gap
 * then starts where the visible logo ends instead of halfway through it.
 */
.brand {
  position: fixed;
  top: 1.25rem;
  left: 1.25rem;
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.logo {
  display: block;
  flex: none;
  width: 6.16rem;
  height: 3rem;
  --rx: 0deg;
  --ry: 0deg;
  transform-style: preserve-3d;
  transform: perspective(700px) rotateX(var(--rx)) rotateY(var(--ry));
  transition:
    transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.25s ease;
}

.logo:hover {
  filter: drop-shadow(4px 4px 0 var(--c-accent));
  transform: perspective(700px) rotateX(var(--rx)) rotateY(var(--ry)) translateY(-2px) scale(1.03);
}

.logo :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}

.to-top {
  border: 2px solid var(--c-border) !important;
  background: var(--c-surface-solid) !important;
  color: var(--c-ink) !important;
  box-shadow: 3px 3px 0 var(--c-accent-shadow);
  transition:
    transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.25s ease,
    background-color 0.25s ease !important;
}

.to-top:hover {
  background: var(--c-accent) !important;
  color: #fff !important;
  box-shadow: 5px 5px 0 var(--c-ink);
  transform: translateY(-2px) scale(1.06);
}

.brand-search {
  display: flex;
  flex: none;
}

.nav {
  padding: 2rem;
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  box-sizing: border-box;
}

/*
 * Reserves the fixed brand cluster's footprint. If the links no longer fit
 * beside it they wrap onto their own row instead of sliding underneath the
 * logo and the search trigger.
 */
.nav .spacer {
  flex: none;
  width: 13.5rem;
  height: 1.5rem;
}

@media (max-width: 768px) {
  /* The trigger drops its label and shortcut below md. */
  .nav .spacer {
    width: 9.5rem;
    height: 1rem;
  }

  .brand {
    top: 0.9rem;
    left: 0.9rem;
    gap: 0.55rem;
  }

  .logo {
    width: 5.4rem;
    height: 2.5rem;
  }

  .nav {
    padding: 1rem 1rem 0.25rem;
    gap: 0.6rem;
  }

  .nav .right {
    gap: 0.7rem;
  }

  .nav a {
    padding: 0.08rem 0.2rem;
  }

  .to-top {
    right: 0.6rem;
    bottom: 0.6rem;
    width: 2.2rem;
    height: 2.2rem;
  }
}

.nav img {
  margin-bottom: 0;
}

.nav a {
  --rx: 0deg;
  --ry: 0deg;
  position: relative;
  isolation: isolate;
  cursor: pointer;
  text-decoration: none;
  color: var(--c-ink);
  opacity: 0.78;
  outline: none;
  padding: 0.12rem 0.3rem;
  border-radius: 8px;
  transform-style: preserve-3d;
  transform: perspective(700px) rotateX(var(--rx)) rotateY(var(--ry));
  transition:
    transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s ease,
    opacity 0.2s ease;
}

/* Sticker pill revealed behind each nav link on hover. */
.nav a::before {
  content: '';
  position: absolute;
  inset: -0.28rem -0.5rem;
  z-index: -1;
  border: 2px solid var(--c-ink);
  border-radius: 9px;
  background: var(--c-accent);
  box-shadow: 3px 3px 0 var(--c-ink);
  opacity: 0;
  transform: scale(0.86) rotate(-2deg);
  transition:
    opacity 0.2s ease,
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

html.dark .nav a::before {
  border-color: var(--c-accent);
  box-shadow: 3px 3px 0 #000;
}

.nav a:hover {
  opacity: 1;
  color: #fff;
  transform: perspective(700px) rotateX(var(--rx)) rotateY(var(--ry)) translateY(-2px) translateZ(12px);
}

html.dark .nav a {
  opacity: 0.86;
}

html.dark .nav a:hover,
html.dark .nav a.router-link-active {
  opacity: 1;
}

.nav a:hover::before {
  opacity: 1;
  transform: scale(1) rotate(-2deg);
}

/* Current page indicator */
.nav a.router-link-active {
  opacity: 1;
  color: var(--c-accent);
  font-weight: 700;
}

.nav a.router-link-active::after {
  content: '';
  position: absolute;
  left: 0.2rem;
  right: 0.2rem;
  bottom: -0.32rem;
  height: 3px;
  border-radius: 999px;
  background: var(--c-accent);
  box-shadow: 0 0 10px color-mix(in srgb, var(--c-accent) 70%, transparent);
  transform-origin: center;
  animation: nav-underline 0.3s ease both;
}

.nav a.router-link-active:hover {
  color: #fff;
}

@keyframes nav-underline {
  from {
    transform: scaleX(0);
    opacity: 0;
  }
  to {
    transform: scaleX(1);
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .nav a,
  .nav a::before,
  .logo,
  .to-top {
    transition: none;
    transform: none;
  }

  .nav a.router-link-active::after {
    animation: none;
    transform: scaleX(1);
    opacity: 1;
  }
}

/* Keyboard focus stays clearly visible even where outline:none is set. */
.header a:focus-visible,
.header button:focus-visible {
  outline: 2px solid var(--c-accent);
  outline-offset: 3px;
  border-radius: 6px;
  opacity: 1;
}

.header button:focus-visible {
  color: var(--c-ink);
}

.nav .right {
  display: grid;
  grid-gap: 1.2rem;
  grid-auto-flow: column;
  flex: none;
  margin-left: auto;
}

.nav .right > * {
  margin: auto;
}

/* gradient text */
.gradient-text {
  background: linear-gradient(120deg, #ef1889, #fd6bfe 55%, #83104f);
  color: transparent;
  background-clip: text;
  .dark & {
    background: linear-gradient(120deg, #fd6bfe, #ff3fb4 50%, #fff1fb);
    color: transparent;
    background-clip: text;
  }
}
</style>
