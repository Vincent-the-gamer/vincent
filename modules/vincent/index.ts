import type { Nuxt, NuxtPage } from 'nuxt/schema'
import matter from 'gray-matter'
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import Markdown from 'unplugin-vue-markdown/vite'
import { getLastModified } from './git'
import { createMarkdownOptions } from './markdown'
import { generateAllOgImages, resolveOgImage } from './og'
import { writeFeeds } from './rss'
import { SearchIndexPlugin } from './search-index'

function walkMarkdownSync(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...walkMarkdownSync(full))
    else if (entry.name.endsWith('.md')) files.push(full)
  }
  return files
}

function toRoutePath(pagesDir: string, file: string) {
  let route = relative(pagesDir, file).split(sep).join('/').replace(/\.md$/, '')
  if (route === 'index') route = ''
  else if (route.endsWith('/index')) route = route.slice(0, -'/index'.length)
  return `/${route}`
}

/** Nuxt auto-loads local modules from `modules/`. */
export default function vincentModule(_options: unknown, nuxt: Nuxt) {
  const rootDir = nuxt.options.rootDir
  const pagesDir = resolve(nuxt.options.srcDir, nuxt.options.dir.pages ?? 'pages')
  const staticRoutes = new Set<string>()

  function collectStaticRoutes(pages: NuxtPage[]) {
    for (const page of pages) {
      if (!page.path.includes(':') && !page.path.includes('[')) staticRoutes.add(page.path)
      if (page.children?.length) collectStaticRoutes(page.children)
    }
  }

  nuxt.hook('vite:extendConfig', (config) => {
    config.plugins?.push(Markdown(createMarkdownOptions(rootDir)), SearchIndexPlugin(pagesDir))
  })

  nuxt.hook('pages:extend', (pages) => {
    for (const file of walkMarkdownSync(pagesDir)) {
      const rel = relative(pagesDir, file).split(sep).join('/')
      if (rel.startsWith('demo/') || rel.endsWith('[...404].md')) continue

      const routePath = toRoutePath(pagesDir, file)
      const data = matter(readFileSync(file, 'utf-8')).data as Record<string, unknown>

      if (!data.lastModified) data.lastModified = getLastModified(rootDir, file)
      if (!data.image) {
        const image = resolveOgImage(file, data)
        if (image) data.image = image
      }

      const isPost = routePath === '/posts' || routePath.startsWith('/posts/')
      const frontmatter = isPost
        ? data
        : {
            title: data.title,
            description: data.description,
            image: data.image,
            lastModified: data.lastModified,
          }

      const name = routePath === '/' ? 'index' : routePath.slice(1).replace(/\//g, '-')
      // Keep links to the old `*.html` URLs working through the SPA fallback.
      const alias = routePath === '/' ? ['/index.html'] : [`${routePath}.html`, `${routePath}/index.html`]
      const meta: Record<string, unknown> = { frontmatter }
      if (data.pageTransition !== undefined) meta.pageTransition = data.pageTransition

      pages.push({
        name,
        path: routePath,
        file,
        alias,
        meta,
      })
    }

    collectStaticRoutes(pages)
  })

  nuxt.hook('prerender:routes', ({ routes }) => {
    for (const route of staticRoutes) routes.add(route)
  })

  nuxt.hook('build:before', async () => {
    if (nuxt.options.dev) return
    await generateAllOgImages(rootDir, pagesDir)
  })

  if (nuxt.options.dev) {
    nuxt.hook('ready', () => {
      void generateAllOgImages(rootDir, pagesDir).catch((error) => {
        console.error('Failed to generate og images', error)
      })
    })
  }

  nuxt.hook('nitro:init', (nitro) => {
    nitro.hooks.hook('prerender:done', async () => {
      await writeFeeds(pagesDir, nitro.options.output.publicDir)
    })
  })
}
