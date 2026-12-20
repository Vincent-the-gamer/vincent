import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    frontmatter?: Record<string, unknown>
  }
}

declare module 'virtual:search-index' {
  import type { SearchDoc } from '#shared/types/search'

  const docs: SearchDoc[]
  export default docs
}

declare module 'aplayer' {
  interface APlayerAudio {
    name: string
    artist: string
    url: string
    cover: string
  }

  interface APlayerOptions {
    container: HTMLElement | string
    fixed?: boolean
    audio?: APlayerAudio[]
  }

  export default class APlayer {
    constructor(options: APlayerOptions)
    destroy(): void
  }
}
