import { effect } from '@benosjs/core'
import { For, Show } from '@benosjs/dom'
import type { JSX } from '@benosjs/dom'
import { Link } from '@benosjs/router'
import { findEntry, groupTitle, type Entry } from './data'
import { Code, Preview } from './parts'
import { pixelIndexRoute, pixelItemRoute } from './routes'

function Details(props: { item: Entry }): JSX.Element {
  const item = props.item
  const entry = item.entry

  return (
    <article class="px-page px-item">
      <p class="px-back">
        <Link to={pixelIndexRoute}>← All pixel components</Link>
      </p>
      <h1 data-route-focus tabIndex={-1}>
        {entry.title}
      </h1>
      <p class="px-lead">{entry.summary}</p>
      <p class="px-card-meta">
        {groupTitle(entry.group)} · {item.kind === 'core' ? 'Benos component' : 'Stylesheet and markup'}
      </p>

      <h2>Add it</h2>
      <Code text={`npx benos add ${entry.name}`} label="Install command" />
      {item.kind === 'catalog' && item.entry.dependsOn.length > 0 && (
        <p class="px-note">
          This also adds{' '}
          {item.entry.dependsOn.map((name, index) => (
            <>
              {index > 0 ? ', ' : ''}
              {findEntry(name) ? (
                <Link to={pixelItemRoute} params={{ name }}>
                  {name}
                </Link>
              ) : (
                // Shared style items such as pixel-icon have no page of their own.
                <code>{name}</code>
              )}
            </>
          ))}
          , which its styles or examples use.
        </p>
      )}

      {item.kind === 'core' ? (
        <>
          <h2>Example</h2>
          <Preview item={item} class="px-stage--page" />
          <Code text={item.entry.code} label={`${entry.title} example`} />
        </>
      ) : (
        <>
          {item.entry.examples.map((example) => (
            <section>
              <h2>{example.title}</h2>
              {example.note && <p class="px-note">{example.note}</p>}
              <Preview item={item} html={example.html} class="px-stage--page" />
              <Code text={example.html} label={`${example.title} markup`} />
            </section>
          ))}
          <h2>Classes</h2>
          <table class="px-table">
            <thead>
              <tr>
                <th scope="col">Class</th>
                <th scope="col">What it does</th>
              </tr>
            </thead>
            <tbody>
              {item.entry.classes.map((row) => (
                <tr>
                  <td>
                    <code>{row.name}</code>
                  </td>
                  <td>{row.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </article>
  )
}

/** The page for one pixel component. */
export default function PixelItem(): JSX.Element {
  const match = pixelItemRoute.match()
  const found = () => findEntry(match.params().name)

  effect(() => {
    const item = found()
    document.title = item ? `Pixel ${item.entry.title.toLowerCase()} — Benos UI` : 'Not found — Benos UI'
  })

  return (
    <main>
      <Show
        when={found()}
        fallback={
          <div class="px-page px-item">
            <h1 data-route-focus tabIndex={-1}>
              No such component
            </h1>
            <p class="px-lead">There is no pixel component called “{match.params().name}”.</p>
            <p>
              <Link to={pixelIndexRoute}>See all pixel components</Link>
            </p>
          </div>
        }
      >
        {/* Keyed by name, so moving from one component's page to another builds a fresh page. */}
        <For each={found() ? [found() as Entry] : []} by={(item) => item.entry.name}>
          {(item) => <Details item={item()} />}
        </For>
      </Show>
    </main>
  )
}
