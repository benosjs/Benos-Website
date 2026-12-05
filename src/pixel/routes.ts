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
