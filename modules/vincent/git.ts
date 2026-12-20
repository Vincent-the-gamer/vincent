import { execFileSync } from 'node:child_process'
import { statSync } from 'node:fs'
import { relative, sep } from 'node:path'

/**
 * Repo-relative path -> last commit author date (ISO).
 * Derived from git instead of the filesystem mtime, because a fresh checkout
 * (CI, or a new clone) resets every file's mtime to checkout time, which would
 * make every post report the same "last updated" date.
 */
let gitLastModified: Map<string, string> | null | undefined

function getGitLastModified(rootDir: string): Map<string, string> | null {
  if (gitLastModified !== undefined) return gitLastModified

  try {
    const output = execFileSync(
      'git',
      ['--no-optional-locks', 'log', '--no-renames', '--pretty=format:\u001E%aI', '--name-only'],
      { cwd: rootDir, encoding: 'utf-8', maxBuffer: 64 * 1024 * 1024 },
    )
    const map = new Map<string, string>()
    let date = ''
    // git log is newest-first, so the first sighting of a file wins.
    for (const line of output.split('\n')) {
      if (line.startsWith('\u001E')) {
        date = line.slice(1).trim()
        continue
      }
      const name = line.trim()
      if (name && date && !map.has(name)) map.set(name, date)
    }
    gitLastModified = map
  } catch {
    // Not a git repo, git missing, etc. - fall back to file mtime.
    gitLastModified = null
  }

  return gitLastModified
}

export function getLastModified(rootDir: string, absPath: string) {
  const repoRelativePath = relative(rootDir, absPath).split(sep).join('/')
  const fromGit = getGitLastModified(rootDir)?.get(repoRelativePath)
  if (fromGit) return new Date(fromGit).toISOString()
  return statSync(absPath).mtime.toISOString()
}
