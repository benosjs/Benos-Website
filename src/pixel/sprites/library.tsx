import { effect, signal } from '@benosjs/core'
import type { JSX } from '@benosjs/dom'
import { Link } from '@benosjs/router'
import { pixelSpriteRoute } from '../routes'
import { PixelButton } from '../vendor/components/pixel-button'
import { PixelInput } from '../vendor/components/pixel-input'
import { SPRITES, packSheet, spriteHeight, spriteWidth, type Sprite } from '../vendor/sprites/index'
import { SpriteCanvas, downloadPng, downloadText } from './canvas'

/** Every tag in the set, most used first. */
const TAGS = (() => {
  const counts = new Map<string, number>()
  for (const sprite of SPRITES) for (const tag of sprite.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([tag]) => tag)
})()

function matches(sprite: Sprite, query: string, tag: string | null): boolean {
  if (tag && !sprite.tags.includes(tag)) return false
  const haystack = `${sprite.name} ${sprite.tags.join(' ')}`.toLowerCase()
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => haystack.includes(word))
}

/** The whole set on one image, as a sprite that can be saved like any other. */
function sheetSprite(): { sprite: Sprite; frames: ReturnType<typeof packSheet>['frames'] } {
  // The sheet is built as rows of text so it reuses the same PNG download as single sprites.
  const sheet = packSheet(SPRITES, 256)
  const palette: Record<string, string> = {}
  const chars = new Map<string, string>()
  const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&*+=?@~^'
  const rows: string[] = []
  for (let y = 0; y < sheet.bitmap.height; y++) {
    let row = ''
    for (let x = 0; x < sheet.bitmap.width; x++) {
      const i = (y * sheet.bitmap.width + x) * 4
      const data = sheet.bitmap.data
      if ((data[i + 3] ?? 0) === 0) {
        row += '.'
        continue
      }
      const colour = `#${[data[i], data[i + 1], data[i + 2]].map((value) => (value ?? 0).toString(16).padStart(2, '0')).join('')}`
      let char = chars.get(colour)
      if (!char) {
        char = alphabet[chars.size] ?? '?'
        chars.set(colour, char)
        palette[char] = colour
      }
      row += char
    }
    rows.push(row)
  }
  return { sprite: { id: 'tech-office-sheet', name: 'Tech office sheet', tags: [], palette, rows }, frames: sheet.frames }
}

/** The sprite library: every sprite with search, tag filters and a sheet of the whole set. */
export default function PixelLibrary(): JSX.Element {
  const query = signal('')
  const tag = signal<string | null>(null)
  const shown = () => SPRITES.filter((sprite) => matches(sprite, query(), tag())).length

  effect(() => {
    document.title = 'Pixel sprite library — Benos'
  })

  function downloadSheet(kind: 'png' | 'json') {
    const sheet = sheetSprite()
    if (kind === 'png') void downloadPng(sheet.sprite, 1, 'tech-office-sheet.png')
    else downloadText(JSON.stringify({ image: 'tech-office-sheet.png', frames: sheet.frames }, null, 2), 'tech-office-sheet.json', 'application/json')
  }

  return (
    <main class="px-page">
      <h1 class="px-title" data-route-focus tabIndex={-1}>
        Sprite library
      </h1>
      <p class="px-lead">
        A tech office set of {SPRITES.length} sprites in one shared palette, so they sit well together. All free.
        Download any of them as PNG, or take the whole set as one sheet.
      </p>
      <p class="px-actions">
        <PixelButton variant="primary" onClick={() => downloadSheet('png')}>
          Download sprite sheet
        </PixelButton>
        <PixelButton onClick={() => downloadSheet('json')}>Sheet positions (JSON)</PixelButton>
      </p>

      <div class="px-filters">
        <PixelInput
          type="search"
          class="px-search"
          placeholder="Search sprites"
          aria-label="Search sprites"
          onInput={(event) => query.set(event.currentTarget.value)}
        />
        <div class="px-groups" role="group" aria-label="Filter by tag">
          <PixelButton
            size="small"
            variant={tag() === null ? 'primary' : 'default'}
            aria-pressed={tag() === null ? 'true' : 'false'}
            onClick={() => tag.set(null)}
          >
            All
          </PixelButton>
          {TAGS.map((name) => (
            <PixelButton
              size="small"
              variant={tag() === name ? 'primary' : 'default'}
              aria-pressed={tag() === name ? 'true' : 'false'}
              onClick={() => tag.set(tag() === name ? null : name)}
            >
              {name}
            </PixelButton>
          ))}
        </div>
      </div>

      <p class="px-count" aria-live="polite">
        {shown() === SPRITES.length ? `${SPRITES.length} sprites` : `${shown()} of ${SPRITES.length} sprites`}
      </p>
      <p class="px-empty" hidden={shown() > 0}>
        No sprites match that. Clear the search or pick another tag.
      </p>

      <ul class="px-sprite-grid">
        {SPRITES.map((sprite) => (
          <li class="px-card px-sprite-card" hidden={!matches(sprite, query(), tag())}>
            <span class="px-sprite-art">
              <SpriteCanvas sprite={sprite} zoom={3} />
            </span>
            <Link to={pixelSpriteRoute} params={{ id: sprite.id }} class="px-card-name">
              {sprite.name}
            </Link>
            <span class="px-card-meta">
              {spriteWidth(sprite)} × {spriteHeight(sprite)}
            </span>
          </li>
        ))}
      </ul>
    </main>
  )
}
