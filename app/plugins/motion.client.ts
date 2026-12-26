/**
 * Global pointer-driven 3D tilt.
 *
 * Delegates from one pointermove listener to any matching interactive element,
 * writing pointer coordinates into CSS custom properties so all motion stays
 * compositor-friendly and works for markdown-generated DOM as well.
 */
const TILT_SELECTOR = [
  '[data-tilt]',
  '.nav a',
  '.brand .logo',
  '.search-trigger',
  '.subnav-filter',
  '.subnav-link',
  '.prose a.item',
  '.prose blockquote',
  '.code-block-wrapper',
  '.waifu-card',
  '.lpd-card',
].join(',')

export default defineNuxtPlugin((nuxtApp) => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  let active: HTMLElement | null = null
  let pendingEvent: PointerEvent | null = null
  let rafId = 0

  function reset(el: HTMLElement) {
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--mx', '50%')
    el.style.setProperty('--my', '50%')
  }

  function clearActive() {
    if (active) reset(active)
    active = null
  }

  function applyTilt() {
    rafId = 0
    const event = pendingEvent
    pendingEvent = null
    if (!event || reduced.matches) return

    const target = event.target instanceof Element ? event.target.closest<HTMLElement>(TILT_SELECTOR) : null
    // Game history holds 40+ multi-megapixel screenshots; never promote them to
    // 3D-transformed layers or the page stalls on GPU memory.
    if (!target || target.closest('.game-card')) {
      clearActive()
      return
    }

    if (target !== active) {
      clearActive()
      active = target
    }

    const rect = target.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))

    const maxTilt = target.matches('.prose blockquote, .code-block-wrapper, [data-tilt]') ? 3.5 : 8
    const rotateX = (0.5 - y) * maxTilt * 2
    const rotateY = (x - 0.5) * maxTilt * 2

    target.style.setProperty('--rx', `${rotateX.toFixed(2)}deg`)
    target.style.setProperty('--ry', `${rotateY.toFixed(2)}deg`)
    target.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
    target.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType === 'touch' || reduced.matches) return
    pendingEvent = event
    if (!rafId) rafId = requestAnimationFrame(applyTilt)
  }

  nuxtApp.hook('app:mounted', () => {
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointercancel', clearActive, { passive: true })
    window.addEventListener('blur', clearActive)
    window.addEventListener('scroll', clearActive, { passive: true })
    document.documentElement.addEventListener('pointerleave', clearActive)
    nuxtApp.hook('page:finish', clearActive)
  })
})
