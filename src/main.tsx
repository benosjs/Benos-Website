import { render } from '@benosjs/dom'
import { Link, Outlet, RouterOutlet, browserHistory, createRouter, mountRoute } from '@benosjs/router'
import { Landing } from './landing'
import {
  homeRoute,
  pixelGeneratorRoute,
  pixelIndexRoute,
  pixelItemRoute,
  pixelLibraryRoute,
  pixelRoute,
  pixelSpriteRoute,
  rootRoute,
} from './pixel/routes'

// The pixel pages are loaded only when visited, so the landing page stays small.
const router = createRouter({
  history: browserHistory(),
  routes: [
    mountRoute(rootRoute, {
      component: () => <Outlet />,
      children: [
        mountRoute(homeRoute, { index: true, component: Landing }),
        mountRoute(pixelRoute, {
          lazy: () => import('./pixel/layout'),
          pending: () => <p role="status">Loading…</p>,
          children: [
            mountRoute(pixelIndexRoute, { index: true, lazy: () => import('./pixel/browser') }),
            mountRoute(pixelLibraryRoute, { lazy: () => import('./pixel/sprites/library') }),
            mountRoute(pixelSpriteRoute, { lazy: () => import('./pixel/sprites/sprite') }),
            mountRoute(pixelGeneratorRoute, { lazy: () => import('./pixel/generator/index') }),
            mountRoute(pixelItemRoute, { lazy: () => import('./pixel/item') }),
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
