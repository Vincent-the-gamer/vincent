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
