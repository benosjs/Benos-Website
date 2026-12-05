import { effect, signal } from '@benosjs/core'
import type { JSX } from '@benosjs/dom'
import { Link } from '@benosjs/router'
import { ENTRIES, GROUPS, groupTitle, matches } from './data'
import { Code, Preview } from './parts'
import { pixelGeneratorRoute, pixelItemRoute, pixelLibraryRoute } from './routes'
import { SPRITES } from './vendor/sprites/index'

/** The pixel set's front page: every component shown live, with a search box and group filter. */
export default function PixelBrowser(): JSX.Element {
  const query = signal('')
  const group = signal<string | null>(null)
  const shown = () => ENTRIES.filter((item) => matches(item, query(), group())).length

  effect(() => {
    document.title = 'Pixel set | Benos UI'
  })

  return (
    <main>
      <header class="px-hero">
        <div class="px-hero-inner">
          <p class="eyebrow">
            <span class="status-dot" aria-hidden="true" /> Benos UI · Pixel set
          </p>
          <h1 data-route-focus tabIndex={-1}>
            Benos, <span>in pixels.</span>
          </h1>
          <p class="px-hero-lead">
            {ENTRIES.length} pixel-styled components with hard borders and offset shadows. Add the ones you want; they
            are copied into your app as code you own.
          </p>
          <Code text="npx benos add pixel-button pixel-card" label="Install command" />
          <p class="px-hero-links">
            <Link to={pixelLibraryRoute} class="text-link text-link-hero">
              Browse {SPRITES.length} free sprites <span aria-hidden="true">→</span>
            </Link>
            <Link to={pixelGeneratorRoute} search={{ sprite: null }} class="text-link text-link-hero">
              Open the generator <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </header>

      <section class="px-page" aria-label="Components">
        <div class="px-filters">
          <input
            type="search"
            class="px-search"
            placeholder="Search components"
            aria-label="Search components"
            onInput={(event) => query.set(event.currentTarget.value)}
          />
          <div class="px-groups" role="group" aria-label="Filter by group">
            <button
              type="button"
              class="px-chip"
              aria-pressed={group() === null ? 'true' : 'false'}
              onClick={() => group.set(null)}
            >
              All
            </button>
            {GROUPS.map((entry) => (
              <button
                type="button"
                class="px-chip"
                aria-pressed={group() === entry.id ? 'true' : 'false'}
                onClick={() => group.set(group() === entry.id ? null : entry.id)}
              >
                {entry.title}
              </button>
            ))}
          </div>
        </div>

        <p class="px-count" aria-live="polite">
          {shown() === ENTRIES.length ? `${ENTRIES.length} components` : `${shown()} of ${ENTRIES.length} components`}
        </p>
        <p class="px-empty" hidden={shown() > 0}>
          No components match that. Clear the search or pick another group.
        </p>

        <ul class="px-grid">
          {ENTRIES.map((item) => (
            <li class="px-card" hidden={!matches(item, query(), group())}>
              <Preview item={item} />
              <Link to={pixelItemRoute} params={{ name: item.entry.name }} class="px-card-name">
                {item.entry.title}
              </Link>
              <span class="px-card-meta">
                {groupTitle(item.entry.group)}
                {item.kind === 'core' ? ' · Benos component' : ''}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
