import type { MarkdownIt } from 'markdown-it'
import type { Options as MarkdownOptions } from 'unplugin-vue-markdown/types'
import MarkdownItShiki from '@shikijs/markdown-it'
import {
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from '@shikijs/transformers'
import anchor from 'markdown-it-anchor'
import GitHubAlerts from 'markdown-it-github-alerts'
import LinkAttributes from 'markdown-it-link-attributes'
import MarkdownItMagicLink from 'markdown-it-magic-link'
// @ts-expect-error missing types
import TOC from 'markdown-it-table-of-contents'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { bundledLanguages } from 'shiki/bundle/full'
import { slugify } from '../../shared/utils/slugify'
import { queueOgImage } from './og'

export function createMarkdownOptions(rootDir: string): MarkdownOptions {
  const pycnLang = JSON.parse(readFileSync(resolve(rootDir, 'shiki/pycn.json'), 'utf-8'))

  return {
    include: /\.md(?:\?|$)/,
    wrapperComponent: (id) => (id.includes('/demo/') ? 'WrapperDemo' : 'WrapperPost'),
    wrapperClasses: (id, code) => (code.includes('@layout-full-width') ? '' : 'prose m-auto slide-enter-content'),
    // Meta tags are rendered by Nuxt (`useSeoMeta`) from the route meta frontmatter.
    headEnabled: false,
    exportFrontmatter: false,
    exposeFrontmatter: false,
    exposeExcerpt: false,
    markdownItOptions: {
      quotes: '""\'\'',
    },
    async markdownItSetup(md) {
      // markdown-exit is API-compatible with markdown-it, but its public types differ.
      const mdit = md as unknown as MarkdownIt
      mdit.use(
        await MarkdownItShiki({
          themes: {
            dark: 'synthwave-84',
            light: 'vitesse-light',
          },
          langs: [...Object.keys(bundledLanguages), pycnLang],
          defaultColor: false,
          cssVariablePrefix: '--s-',
          transformers: [transformerNotationDiff(), transformerNotationHighlight(), transformerNotationWordHighlight()],
        }),
      )

      // Mermaid: render via Vue component on client side
      // Must be after Shiki to avoid being overwritten
      const shikiFence = mdit.renderer.rules.fence!
      if (!shikiFence) return
      mdit.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        if (token?.info.trim() === 'mermaid') {
          return `<MermaidBlock code="${encodeURIComponent(token.content)}" />`
        }
        return shikiFence(tokens, idx, options, env, self)
      }

      mdit.use(anchor, {
        slugify,
        permalink: anchor.permalink.linkInsideHeader({
          symbol: '#',
          renderAttrs: () => ({ 'aria-hidden': 'true' }),
        }),
      })

      mdit.use(LinkAttributes, {
        matcher: (link: string) => /^https?:\/\//.test(link),
        attrs: {
          target: '_blank',
          rel: 'noopener',
        },
      })

      mdit.use(TOC, {
        includeLevel: [1, 2, 3, 4],
        slugify,
        containerHeaderHtml: '<div class="table-of-contents-anchor"><div class="i-ri-menu-2-fill" /></div>',
      })

      mdit.use(GitHubAlerts)
      mdit.use(MarkdownItMagicLink, {
        linksMap: {
          TypeScript: 'https://www.typescriptlang.org/',
          Java: 'https://www.java.com/zh-CN/',
          Python: 'https://www.python.org/',
          GitHub: { link: 'https://github.com/Vincent-the-gamer', imageUrl: 'https://github.com/github.png' },
          Rust: 'https://www.rust-lang.org/zh-CN',
        },
      })
    },
    frontmatterPreprocess(frontmatter, _options, id) {
      const image = queueOgImage(rootDir, id, frontmatter)
      if (image && !frontmatter.image) frontmatter.image = image
      return { head: {}, frontmatter }
    },
  }
}
