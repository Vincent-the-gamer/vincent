import type { FeedOptions, Item } from 'feed'
import { Feed } from 'feed'
import matter from 'gray-matter'
import MarkdownIt from 'markdown-it'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'

const DOMAIN = 'https://blog.vince-g.xyz'
const AUTHOR = {
  name: 'Vincent-the-gamer',
  email: 'erxianqiaottjt@163.com',
  link: DOMAIN,
}
const markdown = MarkdownIt({
  html: true,
  breaks: true,
  linkify: true,
})

async function writeFeed(outDir: string, options: FeedOptions, items: Item[]) {
  options.author = AUTHOR
  options.image = 'https://blog.vince-g.xyz/avatar.png'
  options.favicon = 'https://blog.vince-g.xyz/logo.png'

  const feed = new Feed(options)

  items.forEach((item) => feed.addItem(item))

  await writeFile(join(outDir, 'feed.xml'), feed.rss2(), 'utf-8')
  await writeFile(join(outDir, 'feed.atom'), feed.atom1(), 'utf-8')
  await writeFile(join(outDir, 'feed.json'), feed.json1(), 'utf-8')
}

interface PostFrontmatter {
  title?: string
  description?: string
  date?: string | Date
  lang?: string
  image?: string
  [key: string]: unknown
}

export async function writeFeeds(pagesDir: string, outDir: string) {
  const postsDir = join(pagesDir, 'posts')
  const entries = await readdir(postsDir, { withFileTypes: true })
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md') && !entry.name.includes('index'))
    .map((entry) => join(postsDir, entry.name))

  const options: FeedOptions = {
    title: '诡锋的博客',
    description: "Vincent's Blog",
    id: 'https://blog.vince-g.xyz',
    link: 'https://blog.vince-g.xyz',
    copyright: 'CC BY-NC-SA 4.0 2023-PRESENT © Vincent-the-gamer',
    feedLinks: {
      json: 'https://blog.vince-g.xyz/feed.json',
      atom: 'https://blog.vince-g.xyz/feed.atom',
      rss: 'https://blog.vince-g.xyz/feed.xml',
    },
  }

  const posts: Item[] = (
    await Promise.all(
      files.map(async (file) => {
        const raw = await readFile(file, 'utf-8')
        const { data, content } = matter(raw)
        const frontmatter = data as PostFrontmatter

        if (frontmatter.lang !== 'en') return

        const html = markdown.render(content).replace('src="/', `src="${DOMAIN}/`)

        if (frontmatter.image?.startsWith('/')) frontmatter.image = DOMAIN + frontmatter.image

        const route = relative(pagesDir, file).split(sep).join('/').replace(/\.md$/, '')
        const item: Item = {
          ...frontmatter,
          title: frontmatter.title ?? route,
          date: new Date(frontmatter.date as string | Date),
          content: html,
          author: [AUTHOR],
          link: `${DOMAIN}/${route}`,
        }
        return item
      }),
    )
  ).filter((item): item is Item => Boolean(item))

  posts.sort((a, b) => +new Date(b.date) - +new Date(a.date))

  await writeFeed(outDir, options, posts)
}
