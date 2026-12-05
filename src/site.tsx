import { signal } from '@benosjs/core'
import { Show } from '@benosjs/dom'
import type { JSX } from '@benosjs/dom'
import { Link } from '@benosjs/router'
import { homeRoute, pixelGeneratorRoute, pixelIndexRoute, pixelLibraryRoute } from './pixel/routes'

const GITHUB = 'https://github.com/benosjs/benos'

/**
 * The one header every page shares. On the landing page the section links scroll;
 * from any other page they go to the landing page first.
 */
export function SiteHeader(props: { home?: boolean }): JSX.Element {
  const menuOpen = signal(false)
  const close = () => menuOpen.set(false)
  const section = (id: string) => (props.home ? `#${id}` : `/#${id}`)

  const links = (): JSX.Element => (
    <>
      <a href={section('components')} onClick={close}>
        Components
      </a>
      <Link to={pixelIndexRoute} active="exact" onClick={close}>
        Pixel set
      </Link>
      <Link to={pixelLibraryRoute} onClick={close}>
        Sprites
      </Link>
      <Link to={pixelGeneratorRoute} search={{ sprite: null }} onClick={close}>
        Generator
      </Link>
      <a href={section('why')} onClick={close}>
        Why Benos
      </a>
      <a href={section('how')} onClick={close}>
        How it works
      </a>
    </>
  )

  return (
    <header class="site-header">
      {props.home ? (
        <a class="brand" href="#top" aria-label="Benos home" onClick={close}>
          <img class="brand-mark" src="/benos-mark-light.png" alt="" width="32" height="32" />
          <span>
            benos<span class="brand-period">.</span>
          </span>
        </a>
      ) : (
        <Link to={homeRoute} class="brand" aria-label="Benos home" onClick={close}>
          <img class="brand-mark" src="/benos-mark-light.png" alt="" width="32" height="32" />
          <span>
            benos<span class="brand-period">.</span>
          </span>
        </Link>
      )}

      <nav class="desktop-nav" aria-label="Main navigation">
        {links()}
      </nav>

      <div class="header-actions">
        <a class="github-link" href={GITHUB} target="_blank" rel="noreferrer">
          GitHub <span aria-hidden="true">↗</span>
        </a>
        <a class="header-cta" href={section('start')}>
          Start building <span aria-hidden="true">→</span>
        </a>
        <button
          class="menu-toggle"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen()}
          onClick={() => menuOpen.update((open) => !open)}
        >
          <span></span>
          <span></span>
        </button>
      </div>

      <Show when={menuOpen()}>
        <nav class="mobile-nav" aria-label="Mobile navigation">
          {links()}
          <a href={section('start')} onClick={close}>
            Get started
          </a>
          <a href={GITHUB} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        </nav>
      </Show>
    </header>
  )
}

/** The one footer every page shares. */
export function SiteFooter(props: { home?: boolean }): JSX.Element {
  const mark = (
    <>
      <img class="brand-mark" src="/benos-mark-navy.png" alt="" width="28" height="28" />
      <span>
        benos<span class="brand-period">.</span>
      </span>
    </>
  )
  return (
    <footer class="site-footer">
      {props.home ? (
        <a class="brand footer-brand" href="#top">
          {mark}
        </a>
      ) : (
        <Link to={homeRoute} class="brand footer-brand">
          {mark}
        </Link>
      )}
      <p>Fine-grained UI, with room to think.</p>
      <div class="footer-links">
        <a href={GITHUB} target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
        <a href="https://www.npmjs.com/package/@benosjs/dom" target="_blank" rel="noreferrer">
          npm ↗
        </a>
        <span>MIT License</span>
      </div>
    </footer>
  )
}
