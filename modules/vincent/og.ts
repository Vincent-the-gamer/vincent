import matter from 'gray-matter'
import { Buffer } from 'node:buffer'
import { existsSync, readFileSync } from 'node:fs'
import { copyFile, mkdir, readdir, readFile } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import sharp from 'sharp'

const DOMAIN = 'https://blog.vince-g.xyz'

type Frontmatter = Record<string, unknown>

function readString(frontmatter: Frontmatter, key: string): string | undefined {
  const value = frontmatter[key]
  return typeof value === 'string' ? value : undefined
}

let ogTemplate: string | undefined
function getOgTemplate() {
  ogTemplate ??= readFileSync(new URL('./og-template.svg', import.meta.url), 'utf-8')
  return ogTemplate
}

/** Returns the OG image URL for a Markdown page, if it should get one. */
export function resolveOgImage(id: string, frontmatter: Frontmatter): string | undefined {
  if (!id.endsWith('.md') || readString(frontmatter, 'image')) return
  const title = readString(frontmatter, 'title')
  if (!title) return
  const route = basename(id, '.md')
  if (route === 'index') return
  return `${DOMAIN}/og/${route}.png`
}

async function generateOg(title: string, output: string) {
  if (existsSync(output)) return

  await mkdir(dirname(output), { recursive: true })
  // breakline every 25 chars
  const lines = title
    .trim()
    .split(/(.{0,25})(?:\s|$)/g)
    .filter(Boolean)

  const data: Record<string, string> = {
    line1: lines[0] ?? '',
    line2: lines[1] ?? '',
    line3: lines[2] ?? '',
  }
  const svg = getOgTemplate().replace(/\{\{([^}]+)\}\}/g, (_, name) => data[name] || '')

  console.log(`Generating ${output}`)
  try {
    await sharp(Buffer.from(svg))
      .resize(1200 * 1.1, 630 * 1.1)
      .png()
      .toFile(output)
  } catch (e) {
    console.error('Failed to generate og image', e)
  }
}

async function ensureOgImage(rootDir: string, id: string, frontmatter: Frontmatter) {
  const url = resolveOgImage(id, frontmatter)
  if (!url) return url
  const title = readString(frontmatter, 'title') ?? ''

  const output = resolve(rootDir, 'public', 'og', basename(url))
  if (existsSync(output)) return url

  const sibling = `${id.slice(0, -3)}.png`
  if (existsSync(sibling)) {
    await mkdir(dirname(output), { recursive: true })
    await copyFile(sibling, output)
  } else {
    await generateOg(title.replace(/\s-\s.*$/, '').trim(), output)
  }
  return url
}

/**
 * Called from the Markdown transform. Generation is fire-and-forget here;
 * production builds pre-generate everything in `generateAllOgImages` instead.
 */
export function queueOgImage(rootDir: string, id: string, frontmatter: Frontmatter): string | undefined {
  const url = resolveOgImage(id, frontmatter)
  if (url) {
    void ensureOgImage(rootDir, id, frontmatter).catch((error) => {
      console.error('Failed to generate og image', error)
    })
  }
  return url
}

async function walkMarkdown(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...(await walkMarkdown(full)))
    else if (entry.name.endsWith('.md')) files.push(full)
  }
  return files
}

export async function generateAllOgImages(rootDir: string, pagesDir: string) {
  const files = await walkMarkdown(pagesDir)
  for (const file of files) {
    const { data } = matter(await readFile(file, 'utf-8'))
    await ensureOgImage(rootDir, file, data as Frontmatter)
  }
}
