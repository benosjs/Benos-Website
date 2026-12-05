import { render } from '@benosjs/dom'
import { Link, Outlet, RouterOutlet, browserHistory, createRouter, mountRoute } from '@benosjs/router'
import { Landing } from './landing'
import PixelBrowser from './pixel/browser'
import PixelItem from './pixel/item'
import { PixelLayout } from './pixel/layout'
import { homeRoute, pixelIndexRoute, pixelItemRoute, pixelRoute, rootRoute } from './pixel/routes'

const router = createRouter({
  history: browserHistory(),
  routes: [
    mountRoute(rootRoute, {
      component: () => <Outlet />,
      children: [
        mountRoute(homeRoute, { index: true, component: Landing }),
        mountRoute(pixelRoute, {
          component: PixelLayout,
          children: [
            mountRoute(pixelIndexRoute, { index: true, component: PixelBrowser }),
            mountRoute(pixelItemRoute, { component: PixelItem }),
          ],
        }),
      ],
    }),
  ],
  notFound: () => (
    <main style="padding: 4rem 1.5rem; text-align: center">
      <h1 data-route-focus tabIndex={-1}>
        Page not found
      </h1>
      <p>
        <Link to={homeRoute}>Go to the Benos home page</Link>
      </p>
    </main>
  ),
})

const host = document.querySelector('#app')
if (!(host instanceof HTMLElement)) throw new Error('Missing #app')
render(() => <RouterOutlet router={router} />, host)
