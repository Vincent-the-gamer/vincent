<script setup lang="ts">
const { lang } = defineProps<{ lang?: string }>()

const messages = {
  zh: {
    label: '复制本页链接，提供给 AI Agent',
    copied: '已复制',
  },
  en: {
    label: 'Copy this page link for your AI Agent',
    copied: 'Copied',
  },
} as const

const text = computed(() => (lang === 'zh' ? messages.zh : messages.en))

const copied = ref(false)
let resetTimer: ReturnType<typeof setTimeout> | undefined

function fallbackCopy(text: string) {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  document.body.removeChild(textarea)
}

async function copyLink() {
  // Drop the hash so the recipient always lands at the top of the article.
  const url = `${window.location.origin}${window.location.pathname}`
  try {
    await navigator.clipboard.writeText(url)
  } catch {
    fallbackCopy(url)
  }

  copied.value = true
  clearTimeout(resetTimer)
  resetTimer = setTimeout(() => {
    copied.value = false
  }, 2200)
}

onBeforeUnmount(() => clearTimeout(resetTimer))
</script>

<template>
  <button type="button" class="linkcopy" :class="{ 'is-copied': copied }" @click="copyLink">
    <span class="linkcopy-icon" aria-hidden="true">
      <span class="linkcopy-glyph" :class="copied ? 'i-carbon-checkmark' : 'i-carbon-link'" />
    </span>
    <span class="linkcopy-label">{{ text.label }}</span>
    <span class="linkcopy-trail" aria-live="polite">
      <span v-if="copied" class="linkcopy-done">{{ text.copied }}</span>
      <span v-else class="i-carbon-copy" aria-hidden="true" />
    </span>
  </button>
</template>

<style scoped>
/*
 * Liquid glass: a translucent pill with a blurred colour aurora drifting
 * behind it, a specular sweep on hover, and inner highlights that keep the
 * rim reading as a real pane of glass in both light and dark mode.
 */
.linkcopy {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  max-width: 100%;
  padding: 0.45rem 0.65rem 0.45rem 0.5rem;
  border: 1px solid rgb(255 255 255 / 0.6);
  border-radius: 999px;
  background: linear-gradient(145deg, rgb(255 255 255 / 0.66), rgb(255 255 255 / 0.24) 48%, rgb(255 255 255 / 0.44));
  box-shadow:
    0 6px 18px rgb(15 23 42 / 0.09),
    0 1px 2px rgb(15 23 42 / 0.06),
    inset 0 1px 0 rgb(255 255 255 / 0.85),
    inset 0 -1px 0 rgb(255 255 255 / 0.32);
  backdrop-filter: blur(14px) saturate(180%);
  -webkit-backdrop-filter: blur(14px) saturate(180%);
  color: inherit;
  font: inherit;
  font-size: 0.82rem;
  line-height: 1.2;
  cursor: pointer;
  overflow: hidden;
  transition:
    transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
    box-shadow 0.35s ease,
    border-color 0.35s ease;
}

/* Colour wandering behind the frosted surface — the "liquid" part. */
.linkcopy::before {
  content: '';
  position: absolute;
  inset: -120% -25%;
  z-index: -1;
  background:
    radial-gradient(55% 65% at 18% 28%, rgb(45 212 191 / 0.55), transparent 70%),
    radial-gradient(50% 60% at 82% 72%, rgb(139 92 246 / 0.45), transparent 72%);
  filter: blur(12px);
  opacity: 0.62;
  transition:
    opacity 0.35s ease,
    transform 0.6s ease;
  animation: linkcopy-drift 9s ease-in-out infinite alternate;
}

/* Specular sweep. */
.linkcopy::after {
  content: '';
  position: absolute;
  top: -40%;
  left: -60%;
  width: 42%;
  height: 180%;
  background: linear-gradient(100deg, transparent, rgb(255 255 255 / 0.75), transparent);
  transform: rotate(12deg);
  opacity: 0;
  pointer-events: none;
  transition:
    transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 0.3s ease;
}

.linkcopy:hover {
  transform: translateY(-1px);
  border-color: rgb(255 255 255 / 0.78);
  box-shadow:
    0 10px 24px rgb(15 23 42 / 0.13),
    0 1px 2px rgb(15 23 42 / 0.06),
    inset 0 1px 0 rgb(255 255 255 / 0.92),
    inset 0 -1px 0 rgb(255 255 255 / 0.38);
}

.linkcopy:hover::before {
  opacity: 0.9;
  transform: scale(1.05);
}

.linkcopy:hover::after {
  transform: translateX(420%) rotate(12deg);
  opacity: 1;
}

.linkcopy:active {
  transform: translateY(0) scale(0.985);
}

.linkcopy:focus-visible {
  border-color: rgb(45 212 191 / 0.7);
}

/*
 * The circle background must live on this wrapper, not on the glyph itself:
 * UnoCSS paints icons with `background-color: currentColor`, so a
 * `background` shorthand on the glyph would replace the icon colour with the
 * translucent circle colour and render the icon nearly invisible.
 */
.linkcopy-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 1.7rem;
  height: 1.7rem;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.5);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.9),
    0 1px 2px rgb(15 23 42 / 0.08);
  font-size: 1rem;
  transition:
    color 0.25s ease,
    transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.linkcopy-glyph {
  display: inline-flex;
  opacity: 0.8;
  transition: opacity 0.25s ease;
}

.linkcopy-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
  letter-spacing: 0.01em;
  opacity: 0.82;
}

.linkcopy-trail {
  display: inline-flex;
  align-items: center;
  flex: none;
  opacity: 0.45;
  font-size: 0.95rem;
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}

.linkcopy:hover .linkcopy-trail {
  opacity: 0.8;
  transform: translateY(-1px);
}

.linkcopy-done {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: #0f766e;
  white-space: nowrap;
}

.linkcopy.is-copied {
  border-color: rgb(45 212 191 / 0.55);
}

.linkcopy.is-copied::before {
  opacity: 0.92;
}

.linkcopy.is-copied .linkcopy-icon {
  color: #0f766e;
  transform: scale(1.06);
}

.linkcopy.is-copied .linkcopy-glyph {
  opacity: 1;
}

.linkcopy.is-copied .linkcopy-trail {
  opacity: 1;
  transform: none;
}

html.dark .linkcopy {
  border-color: rgb(255 255 255 / 0.16);
  background: linear-gradient(145deg, rgb(255 255 255 / 0.16), rgb(255 255 255 / 0.05) 48%, rgb(255 255 255 / 0.1));
  box-shadow:
    0 6px 18px rgb(0 0 0 / 0.35),
    0 1px 2px rgb(0 0 0 / 0.4),
    inset 0 1px 0 rgb(255 255 255 / 0.22),
    inset 0 -1px 0 rgb(255 255 255 / 0.06);
}

html.dark .linkcopy:hover {
  border-color: rgb(255 255 255 / 0.3);
}

html.dark .linkcopy::before {
  opacity: 0.45;
}

html.dark .linkcopy-icon {
  background: rgb(255 255 255 / 0.12);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.18),
    0 1px 2px rgb(0 0 0 / 0.3);
}

html.dark .linkcopy-done,
html.dark .linkcopy.is-copied .linkcopy-icon {
  color: #5eead4;
}

/* Keep the article usable when the platform has no backdrop blur. */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .linkcopy {
    background: rgb(255 255 255 / 0.94);
  }

  html.dark .linkcopy {
    background: rgb(24 26 31 / 0.96);
  }
}

@keyframes linkcopy-drift {
  from {
    transform: translate3d(-4%, -3%, 0) scale(1);
  }

  to {
    transform: translate3d(5%, 4%, 0) scale(1.08);
  }
}

@media (prefers-reduced-motion: reduce) {
  .linkcopy,
  .linkcopy::before,
  .linkcopy::after,
  .linkcopy-icon,
  .linkcopy-glyph,
  .linkcopy-trail {
    animation: none;
    transition: none;
  }

  .linkcopy:hover,
  .linkcopy:active {
    transform: none;
  }

  .linkcopy:hover::after {
    opacity: 0;
  }
}
</style>
