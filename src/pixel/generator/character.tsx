import { computed, signal } from '@benosjs/core'
import type { JSX } from '@benosjs/dom'
import { ExportBar, SpriteCanvas } from '../sprites/canvas'
import { PixelButton } from '../vendor/components/pixel-button'
import {
  ACCENT_COLOURS,
  ACCESSORIES,
  BOTTOMS,
  BOTTOM_COLOURS,
  DEFAULT_CHARACTER,
  HAIR_COLOURS,
  HAIR_STYLES,
  SHOE_COLOURS,
  SKIN_TONES,
  TOPS,
  TOP_COLOURS,
  buildCharacter,
  randomCharacter,
  type CharacterChoices,
  type Part,
  type Sprite,
  type Swatch,
} from '../vendor/sprites/index'

/** Build a character by choosing parts and colours. */
export function CharacterTool(props: { onRecolour: (sprite: Sprite) => void }): JSX.Element {
  const choices = signal<CharacterChoices>(DEFAULT_CHARACTER)
  const sprite = computed(() => ({ ...buildCharacter(choices()), name: 'Character' }))
  const set = (change: Partial<CharacterChoices>) => choices.set({ ...choices(), ...change })

  function Parts(part: { title: string; options: Part[]; key: 'hairStyle' | 'top' | 'bottom' | 'accessory' }): JSX.Element {
    return (
      <div>
        <h3>{part.title}</h3>
        <div class="px-options" role="group" aria-label={part.title}>
          {part.options.map((option) => (
            <PixelButton
              size="small"
              variant={choices()[part.key] === option.id ? 'primary' : 'default'}
              aria-pressed={choices()[part.key] === option.id ? 'true' : 'false'}
              onClick={() => set({ [part.key]: option.id })}
            >
              {option.name}
            </PixelButton>
          ))}
        </div>
      </div>
    )
  }

  function Swatches(part: {
    title: string
    options: Swatch[]
    key: 'skin' | 'hairColour' | 'topColour' | 'bottomColour' | 'shoeColour' | 'accent'
  }): JSX.Element {
    return (
      <div>
        <h3>{part.title}</h3>
        <div class="px-swatches" role="group" aria-label={part.title}>
          {part.options.map((option) => (
            <button
              type="button"
              class="px-swatch-button"
              style={`background: ${option.colour}`}
              aria-label={option.name}
              title={option.name}
              aria-pressed={choices()[part.key] === option.colour ? 'true' : 'false'}
              onClick={() => set({ [part.key]: option.colour })}
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div class="px-tool">
      <div class="px-tool-preview">
        <div class="px-checker">
          <SpriteCanvas sprite={sprite()} zoom={10} label="Your character" />
        </div>
        <div class="px-options">
          <PixelButton onClick={() => choices.set(randomCharacter())}>Randomise</PixelButton>
          <PixelButton onClick={() => props.onRecolour(sprite())}>Fine-tune colours</PixelButton>
        </div>
        <ExportBar sprite={sprite()} filename="character" />
      </div>

      <div class="px-tool-controls">
        <Swatches title="Skin" options={SKIN_TONES} key="skin" />
        <Parts title="Hair" options={HAIR_STYLES} key="hairStyle" />
        <Swatches title="Hair colour" options={HAIR_COLOURS} key="hairColour" />
        <Parts title="Top" options={TOPS} key="top" />
        <Swatches title="Top colour" options={TOP_COLOURS} key="topColour" />
        <Parts title="Bottoms" options={BOTTOMS} key="bottom" />
        <Swatches title="Bottoms colour" options={BOTTOM_COLOURS} key="bottomColour" />
        <Swatches title="Shoes" options={SHOE_COLOURS} key="shoeColour" />
        <Parts title="Accessory" options={ACCESSORIES} key="accessory" />
        <Swatches title="Detail colour" options={ACCENT_COLOURS} key="accent" />
      </div>
    </div>
  )
}
