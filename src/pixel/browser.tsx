import { effect, signal } from '@benosjs/core'
import type { JSX } from '@benosjs/dom'
import { Link } from '@benosjs/router'
import { ENTRIES, GROUPS, groupTitle, matches } from './data'
import { Code, Preview } from './parts'
import { pixelGeneratorRoute, pixelItemRoute, pixelLibraryRoute } from './routes'
import { PixelButton } from './vendor/components/pixel-button'
import { PixelInput } from './vendor/components/pixel-input'
import { PixelWall } from './vendor/components/pixel-wall'
import { SPRITES } from './vendor/sprites/index'

/** The pixel set's front page: every component shown live, with a search box and group filter. */
export default function PixelBrowser(): JSX.Element {
  const query = signal('')
  const group = signal<string | null>(null)
  const shown = () => ENTRIES.filter((item) => matches(item, query(), group())).length

  effect(() => {
    document.title = 'Pixel set — Benos UI'
  })

  return (
    <main>
      <PixelWall dark reaction="both" cellSize={28} class="px-hero">
        <h1 data-route-focus tabIndex={-1}>
          Benos, in pixels.
        </h1>
        <p>
          {ENTRIES.length} pixel-styled components with hard borders and offset shadows. Add the ones you want; they are
          copied into your app as code you own.
        </p>
        <Code text="npx benos add pixel-button pixel-card" label="Install command" />
        <p class="px-hero-links">
          <Link to={pixelLibraryRoute}>Browse {SPRITES.length} free sprites</Link>
          <Link to={pixelGeneratorRoute} search={{ sprite: null }}>
            Open the generator
          </Link>
        </p>
      </PixelWall>

      <section class="px-page" aria-label="Components">
        <div class="px-filters">
          <PixelInput
            type="search"
            class="px-search"
            placeholder="Search components"
            aria-label="Search components"
            onInput={(event) => query.set(event.currentTarget.value)}
          />
          <div class="px-groups" role="group" aria-label="Filter by group">
            <PixelButton
              size="small"
              variant={group() === null ? 'primary' : 'default'}
              aria-pressed={group() === null ? 'true' : 'false'}
              onClick={() => group.set(null)}
            >
              All
            </PixelButton>
            {GROUPS.map((entry) => (
              <PixelButton
                size="small"
                variant={group() === entry.id ? 'primary' : 'default'}
                aria-pressed={group() === entry.id ? 'true' : 'false'}
                onClick={() => group.set(group() === entry.id ? null : entry.id)}
              >
                {entry.title}
              </PixelButton>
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
