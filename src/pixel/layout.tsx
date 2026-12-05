import type { JSX } from '@benosjs/dom'
import { Outlet } from '@benosjs/router'
import { SiteFooter, SiteHeader } from '../site'
import '../style.css'
import './vendor/styles/index.css'
import './pixel.css'

/** The frame around every pixel page: the site's own header and footer around the page. */
export default function PixelLayout(): JSX.Element {
  return (
    <div class="px-root">
      <SiteHeader />
      <Outlet />
      <SiteFooter />
    </div>
  )
}
