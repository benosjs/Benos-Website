import { route } from '@benosjs/router'

// Route references only. Pages import these; this file imports no pages.
export const rootRoute = route('/')
export const homeRoute = route('/')
/** The layout around every pixel page. */
export const pixelRoute = route('/pixel')
/** The components browser. */
export const pixelIndexRoute = route('/pixel')
/** One component, by its registry name such as "pixel-button". */
export const pixelItemRoute = route('/pixel/:name')

/** The sprite library and one sprite's page. */
export const pixelLibraryRoute = route('/pixel/library')
export const pixelSpriteRoute = route('/pixel/library/:id')
/** The generator. `sprite` opens a library sprite ready to recolour. */
export const pixelGeneratorRoute = route('/pixel/generator', {
  search: {
    parse: (raw: URLSearchParams): { sprite: string | null } => ({ sprite: raw.get('sprite') }),
    stringify: (value: { sprite: string | null }) =>
      new URLSearchParams(value.sprite ? { sprite: value.sprite } : {}),
  },
})
