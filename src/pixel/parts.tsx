import { signal } from '@benosjs/core'
import type { JSX } from '@benosjs/dom'
import { PixelButton } from './vendor/components/pixel-button'
import type { Entry } from './data'

/** Shows a component working: the Benos component itself, or the example markup for a stylesheet-only one. */
export function Preview(props: { item: Entry; html?: string; class?: string }): JSX.Element {
  const item = props.item
  if (item.kind === 'core') {
    return <div class={['px-stage', props.class].filter(Boolean).join(' ')}>{item.entry.demo()}</div>
  }
  const html = props.html ?? item.entry.examples[0]?.html ?? ''
  return (
    <div
      class={['px-stage', props.class].filter(Boolean).join(' ')}
      ref={(element: HTMLDivElement) => {
        // The catalog's examples are plain HTML written for this purpose, so they are set as HTML.
        element.innerHTML = html
      }}
    />
  )
}

/** A block of code with a button that copies it. */
export function Code(props: { text: string; label?: string }): JSX.Element {
  const copied = signal(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(props.text)
      copied.set(true)
      window.setTimeout(() => copied.set(false), 1500)
    } catch {
      // Clipboard access can be refused; the code can still be selected by hand.
    }
  }

  return (
    <div class="px-code">
      <pre tabIndex={0} aria-label={props.label ?? 'Code'}>
        <code>{props.text}</code>
      </pre>
      <PixelButton size="small" onClick={copy}>
        {copied() ? 'Copied' : 'Copy'}
      </PixelButton>
    </div>
  )
}
