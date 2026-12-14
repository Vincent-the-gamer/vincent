import { createRequire } from 'node:module'

/**
 * Bun ships its own slim `undici` module, which only exposes the `redirect`,
 * `retry` and `dump` interceptors. jsdom 31 reads `interceptors.decompress`
 * unconditionally in `createResourceSettings`, so every `new JSDOM(...)` throws
 * under Bun:
 *
 *   TypeError: undiciInterceptors.decompress is not a function
 *
 * vite-ssg uses jsdom only to parse already-rendered HTML (no subresources are
 * loaded), so a pass-through interceptor is enough. Under Node the real
 * implementation is already present and this is a no-op.
 */
const undici = createRequire(import.meta.url)('undici') as {
  interceptors: Record<string, unknown>
}

if (typeof undici.interceptors.decompress !== 'function') {
  undici.interceptors.decompress =
    () => (dispatch: (opts: unknown, handler: unknown) => unknown) => (opts: unknown, handler: unknown) =>
      dispatch(opts, handler)
}
