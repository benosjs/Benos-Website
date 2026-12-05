import type { JSX } from '@benosjs/dom'
import { Link, Outlet } from '@benosjs/router'
import { homeRoute, pixelIndexRoute } from './routes'
import './vendor/styles/index.css'
import './pixel.css'

/** The frame around every pixel page: a header back to Benos, the page, and a footer. */
export function PixelLayout(): JSX.Element {
  return (
    <div class="px-root">
      <header class="px-header">
        <Link to={homeRoute} class="px-brand" aria-label="Benos home">
          <img src="/benos-mark-navy.png" alt="" width="24" height="24" />
          <span>benos</span>
        </Link>
        <nav class="px-nav" aria-label="Pixel set">
          <Link to={pixelIndexRoute} active="exact">
            Pixel set
          </Link>
          <a href="https://github.com/benosjs/benos/blob/main/docs/ui/pixel.md">Guide</a>
          <a href="https://github.com/benosjs/benos">GitHub</a>
        </nav>
      </header>
      <Outlet />
      <footer class="px-footer">
        <span>Benos pixel set. MIT License.</span>
        <Link to={homeRoute}>Back to Benos</Link>
      </footer>
    </div>
  )
}
