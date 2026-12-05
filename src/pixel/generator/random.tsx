import { computed, signal } from '@benosjs/core'
import { For } from '@benosjs/dom'
import type { JSX } from '@benosjs/dom'
import { ExportBar, SpriteCanvas } from '../sprites/canvas'
import { PixelButton } from '../vendor/components/pixel-button'
import { PixelField, PixelInput } from '../vendor/components/pixel-input'
import { PixelSelect } from '../vendor/components/pixel-select'
import {
  ITEM_KINDS,
  TILE_STYLES,
  generateCreature,
  generateItem,
  generateTile,
  repeatSprite,
  type ItemKind,
  type Sprite,
  type TileStyle,
} from '../vendor/sprites/index'

type Kind = 'creature' | 'item' | 'tile'

const KINDS: Array<{ id: Kind; name: string }> = [
  { id: 'creature', name: 'Creatures' },
  { id: 'item', name: 'Items' },
  { id: 'tile', name: 'Floor tiles' },
]

/** How many results are offered at once. */
const BATCH = 12
const MAX_SEED = 999_999

/** Roll random creatures, items and floor tiles. Every result has a number that brings it back. */
export function RandomTool(props: { onRecolour: (sprite: Sprite) => void }): JSX.Element {
  const kind = signal<Kind>('creature')
  const item = signal<ItemKind>('potion')
  const tile = signal<TileStyle>('bricks')
  // The first result shown; the rest of the batch follow it in order.
  const first = signal(1)
  const seed = signal(1)

  const make = (value: number): Sprite =>
    kind() === 'creature' ? generateCreature(value) : kind() === 'item' ? generateItem(value, item()) : generateTile(value, tile())
  const sprite = computed(() => make(seed()))
  // The key changes with the kind as well as the number, so switching kind redraws every tile.
  const batch = computed(() =>
    Array.from({ length: BATCH }, (_, index) => ({ seed: first() + index, key: `${kind()}:${item()}:${tile()}:${first() + index}` })),
  )

  function rollMore() {
    const next = 1 + Math.floor(Math.random() * (MAX_SEED - BATCH))
    first.set(next)
    seed.set(next)
  }

  function typeSeed(text: string) {
    const value = Number(text)
    if (text.trim() !== '' && Number.isInteger(value) && value >= 0 && value <= MAX_SEED) seed.set(value)
  }

  return (
    <div class="px-tool">
      <div class="px-tool-preview">
        <div class="px-checker">
          <SpriteCanvas
            sprite={kind() === 'tile' ? repeatSprite(sprite(), 3, 3) : sprite()}
            zoom={kind() === 'tile' ? 5 : 14}
            label={`${sprite().name} number ${seed()}`}
          />
        </div>
        <p class="px-hint" hidden={kind() !== 'tile'}>
          Shown repeated three times each way, to check the joins.
        </p>
        <div class="px-options">
          <PixelButton onClick={() => props.onRecolour(sprite())}>Fine-tune colours</PixelButton>
        </div>
        <ExportBar sprite={sprite()} filename={`${sprite().id}-${seed()}`} />
      </div>

      <div class="px-tool-controls">
        <div>
          <h3>Make</h3>
          <div class="px-options" role="group" aria-label="What to make">
            {KINDS.map((option) => (
              <PixelButton
                size="small"
                variant={kind() === option.id ? 'primary' : 'default'}
                aria-pressed={kind() === option.id ? 'true' : 'false'}
                onClick={() => kind.set(option.id)}
              >
                {option.name}
              </PixelButton>
            ))}
          </div>
        </div>

        <div hidden={kind() !== 'item'}>
          <PixelField label="Item">
            <PixelSelect onChange={(event) => item.set(event.currentTarget.value as ItemKind)}>
              {ITEM_KINDS.map((option) => (
                <option value={option.id}>{option.name}</option>
              ))}
            </PixelSelect>
          </PixelField>
        </div>
        <div hidden={kind() !== 'tile'}>
          <PixelField label="Pattern">
            <PixelSelect onChange={(event) => tile.set(event.currentTarget.value as TileStyle)}>
              {TILE_STYLES.map((option) => (
                <option value={option.id}>{option.name}</option>
              ))}
            </PixelSelect>
          </PixelField>
        </div>

        <div>
          <h3>Pick one</h3>
          <ul class="px-batch">
            <For each={batch()} by={(entry) => entry.key}>
              {(entry) => (
                <li>
                  <button
                    type="button"
                    class="px-pick"
                    aria-pressed={entry().seed === seed() ? 'true' : 'false'}
                    aria-label={`Result number ${entry().seed}`}
                    onClick={() => seed.set(entry().seed)}
                  >
                    <SpriteCanvas sprite={make(entry().seed)} zoom={3} />
                  </button>
                </li>
              )}
            </For>
          </ul>
        </div>

        <div class="px-options">
          <PixelButton variant="primary" data-testid="random-roll" onClick={rollMore}>
            Roll more
          </PixelButton>
        </div>

        <PixelField label="Number" hint="Each result has a number. Type one in to get the same result back.">
          <PixelInput
            type="number"
            data-testid="random-seed"
            min={0}
            max={MAX_SEED}
            step={1}
            value={String(seed())}
            onInput={(event) => typeSeed(event.currentTarget.value)}
          />
        </PixelField>
      </div>
    </div>
  )
}
