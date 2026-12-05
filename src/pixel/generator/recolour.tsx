import { batch, computed, effect, signal, type ReadonlySignal } from '@benosjs/core'
import { For } from '@benosjs/dom'
import type { JSX } from '@benosjs/dom'
import { Code } from '../parts'
import { ExportBar, SpriteCanvas } from '../sprites/canvas'
import { PixelButton } from '../vendor/components/pixel-button'
import { PixelField } from '../vendor/components/pixel-input'
import { PixelSelect } from '../vendor/components/pixel-select'
import {
  RECOLOUR_PRESETS,
  SPRITES,
  mapPalette,
  recolour,
  shiftHue,
  spriteHeight,
  spriteWidth,
  type Sprite,
} from '../vendor/sprites/index'

/** The value the sprite picker uses for a sprite made in another tool. */
export const CUSTOM = 'custom'

interface Props {
  /** A library sprite's id, or CUSTOM for one handed over from another tool. */
  spriteId: ReadonlySignal<string>
  onSpriteChange: (id: string) => void
  custom: ReadonlySignal<Sprite | null>
}

/** Swap a sprite's colours: presets, a hue shift, or one colour at a time. */
export function RecolourTool(props: Props): JSX.Element {
  const presetId = signal<string | null>(null)
  const hue = signal(0)
  const edits = signal<Record<string, string>>({})

  const base = computed<Sprite>(() => {
    const custom = props.custom()
    if (props.spriteId() === CUSTOM && custom) return custom
    return SPRITES.find((sprite) => sprite.id === props.spriteId()) ?? (SPRITES[0] as Sprite)
  })
  const result = computed<Sprite>(() => {
    const preset = RECOLOUR_PRESETS.find((item) => item.id === presetId())
    const withPreset = preset ? mapPalette(base(), preset.apply) : base()
    return recolour(shiftHue(withPreset, hue()), edits())
  })
  const changed = () => presetId() !== null || hue() !== 0 || Object.keys(edits()).length > 0
  const zoom = () => Math.max(1, Math.floor(256 / Math.max(spriteWidth(base()), spriteHeight(base()))))

  function reset() {
    batch(() => {
      presetId.set(null)
      hue.set(0)
      edits.set({})
    })
  }

  // A sprite handed over from another tool arrives as it was made, without the last sprite's changes.
  effect(() => {
    props.custom()
    reset()
  })

  /** Colour edits belong to one sprite, so choosing another starts again. */
  function choose(id: string) {
    reset()
    props.onSpriteChange(id)
  }

  return (
    <div class="px-tool">
      <div class="px-tool-preview">
        <div class="px-checker">
          <SpriteCanvas sprite={result()} zoom={zoom()} label="Recoloured sprite" />
        </div>
        <ExportBar sprite={result()} filename={`${base().id}-recoloured`} />
      </div>

      <div class="px-tool-controls">
        <PixelField label="Sprite">
          <PixelSelect data-testid="recolour-sprite" onChange={(event) => choose(event.currentTarget.value)}>
            <option value={CUSTOM} hidden={props.custom() === null} selected={props.spriteId() === CUSTOM}>
              Your {(props.custom()?.name ?? 'sprite').toLowerCase()}
            </option>
            {SPRITES.map((sprite) => (
              <option value={sprite.id} selected={props.spriteId() === sprite.id}>
                {sprite.name}
              </option>
            ))}
          </PixelSelect>
        </PixelField>

        <div>
          <h3>Presets</h3>
          <div class="px-options" role="group" aria-label="Presets">
            <PixelButton
              size="small"
              variant={presetId() === null ? 'primary' : 'default'}
              aria-pressed={presetId() === null ? 'true' : 'false'}
              onClick={() => presetId.set(null)}
            >
              Original
            </PixelButton>
            {RECOLOUR_PRESETS.map((preset) => (
              <PixelButton
                size="small"
                variant={presetId() === preset.id ? 'primary' : 'default'}
                aria-pressed={presetId() === preset.id ? 'true' : 'false'}
                onClick={() => presetId.set(preset.id)}
              >
                {preset.name}
              </PixelButton>
            ))}
          </div>
        </div>

        <label class="benos-pixel-field px-hue">
          <span class="benos-pixel-label">Shift all hues: {hue()}°</span>
          <input
            type="range"
            min={-180}
            max={180}
            step={5}
            value={hue()}
            onInput={(event) => hue.set(Number(event.currentTarget.value))}
          />
        </label>

        <div>
          <h3>Colours</h3>
          <p class="px-hint">Pick a colour to change every pixel that uses it.</p>
          <ul class="px-colours">
            <For each={Object.keys(result().palette)} by={(char) => `${base().id}:${char}`}>
              {(char) => (
                <li>
                  <label>
                    <input
                      type="color"
                      value={result().palette[char()] ?? '#000000'}
                      aria-label={`Colour ${char()}`}
                      onInput={(event) => edits.set({ ...edits(), [char()]: event.currentTarget.value })}
                    />
                    <code>{result().palette[char()]}</code>
                  </label>
                </li>
              )}
            </For>
          </ul>
        </div>

        <div class="px-options">
          <PixelButton size="small" disabled={!changed()} onClick={reset}>
            Reset colours
          </PixelButton>
        </div>
        <details class="px-source-toggle">
          <summary>Show the recoloured sprite's source</summary>
          <Code text={JSON.stringify({ palette: result().palette, rows: result().rows }, null, 2)} label="Sprite source" />
        </details>
      </div>
    </div>
  )
}
