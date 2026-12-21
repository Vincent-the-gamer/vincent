import { createLocalFontProcessor } from '@unocss/preset-web-fonts/local'
import transformerDirectives from '@unocss/transformer-directives'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-20',
  modules: ['floating-vue/nuxt', '@unocss/nuxt', '@vueuse/nuxt'],
  experimental: {
    // Markdown pages are compiled by unplugin-vue-markdown, so Nuxt cannot scan
    // page meta from the source files; route meta is injected by the local module.
    scanPageMeta: false,
  },
  css: [
    '@unocss/reset/tailwind.css',
    'markdown-it-github-alerts/styles/github-colors-light.css',
    'markdown-it-github-alerts/styles/github-colors-dark-class.css',
    'markdown-it-github-alerts/styles/github-base.css',
    '@snackbar/core/dist/snackbar.css',
    '~/assets/styles/main.css',
    '~/assets/styles/prose.css',
    '~/assets/styles/markdown.css',
    '~/assets/styles/theme.css',
  ],
  unocss: {
    shortcuts: [
      {
        'bg-base': 'bg-[var(--c-surface)]',
        'color-base': 'text-[var(--c-ink)]',
        'border-base': 'border-[var(--c-border-soft)]',
        btn: 'px-4 py-1 rounded inline-block bg-[var(--c-accent)] text-white cursor-pointer hover:bg-[var(--c-accent-2)] active:scale-98 disabled:cursor-default disabled:bg-gray-600 disabled:opacity-50',
      },
      [
        /^btn-(\w+)$/,
        ([, color]) =>
          `op50 px2.5 py1 transition-all duration-200 ease-out no-underline! active:scale-98 hover:(op100 text-${color} bg-${color}/10) border border-base! rounded`,
      ],
    ],
    rules: [
      [
        /^slide-enter-(\d+)$/,
        ([, n]) => ({
          '--enter-stage': n,
        }),
      ],
    ],
    attributify: true,
    wind3: true,
    icons: {
      extraProperties: {
        display: 'inline-block',
        height: '1.2em',
        width: '1.2em',
        'vertical-align': 'text-bottom',
      },
    },
    webFonts: {
      fonts: {
        sans: 'Inter',
        mono: 'DM Mono',
        condensed: 'Roboto Condensed',
        wisper: 'Bad Script',
        display: 'Bangers',
        hand: 'Permanent Marker',
      },
      processors: createLocalFontProcessor(),
    },
    transformers: [transformerDirectives()],
    safelist: ['i-ri-menu-2-fill'],
  },
  app: {
    pageTransition: { name: 'page-3d', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'zh' },
      bodyAttrs: { class: 'font-sans relative' },
      title: '诡锋 Vincent',
      meta: [
        { name: 'author', content: 'Vincent-the-gamer' },
        { 'http-equiv': 'X-UA-Compatible', content: 'chrome=1' },
        { name: 'revisit-after', content: '7 days' },
        { name: 'msapplication-TileColor', content: '#ffffff' },
      ],
      link: [
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/favicon/apple-touch-icon.png' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon/favicon-16x16.png' },
        { rel: 'manifest', href: '/favicon/site.webmanifest' },
      ],
      script: [
        {
          key: 'dark-mode-init',
          tagPriority: 'critical',
          innerHTML: `;(function(){const prefersDark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;const setting=localStorage.getItem('vueuse-color-scheme')||'auto';if(setting==='dark'||(prefersDark&&setting!=='light'))document.documentElement.classList.toggle('dark',true)})()`,
        },
      ],
    },
  },
  vite: {
    vue: {
      include: [/\.vue$/, /\.md$/],
    },
  },
  nitro: {
    prerender: {
      crawlLinks: false,
    },
  },
})
