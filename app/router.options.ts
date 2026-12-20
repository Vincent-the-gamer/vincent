import type { RouterConfig } from 'nuxt/schema'

export default <RouterConfig>{
  scrollBehavior(_to, _from, savedPosition) {
    if (import.meta.client) {
      const html = document.documentElement
      // Only play the slide-in animation when the page starts at the top.
      html.classList.toggle('no-sliding', Boolean(savedPosition?.top))
    }
    return savedPosition ?? { left: 0, top: 0 }
  },
}
