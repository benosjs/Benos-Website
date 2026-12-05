import { effect, signal } from '@benosjs/core'
import type { JSX } from '@benosjs/dom'
import { pixelGeneratorRoute } from '../routes'
import { PixelTabs } from '../vendor/components/pixel-tabs'
import { SPRITES, type Sprite } from '../vendor/sprites/index'
import { CharacterTool } from './character'
import { ImageTool } from './image'
import { RandomTool } from './random'
import { CUSTOM, RecolourTool } from './recolour'

/** The generator: four tools in tabs. A sprite made in one can be handed to the recolour tool. */
export default function PixelGenerator(): JSX.Element {
  const wanted = pixelGeneratorRoute.match().search().sprite
  const tab = signal('recolour')
  const spriteId = signal(SPRITES.some((sprite) => sprite.id === wanted) ? (wanted as string) : (SPRITES[0]?.id ?? ''))
  const custom = signal<Sprite | null>(null)

  effect(() => {
    document.title = 'Pixel art generator — Benos'
  })

  /** Opens a sprite made in another tool in the recolour tool. */
  function fineTune(sprite: Sprite) {
    custom.set(sprite)
    spriteId.set(CUSTOM)
    tab.set('recolour')
  }

  return (
    <main class="px-page">
      <h1 class="px-title" data-route-focus tabIndex={-1}>
        Generator
      </h1>
      <p class="px-lead">
        Recolour any sprite from the library, build a character from parts, turn an image into pixel art, or roll random
        creatures, items and floor tiles. Everything runs in your browser, and the result downloads as PNG.
      </p>
      <PixelTabs
        class="px-generator"
        label="Generator tools"
        value={tab()}
        onValueChange={(details) => tab.set(details.value)}
        items={[
          {
            value: 'recolour',
            label: 'Recolour',
            content: <RecolourTool spriteId={spriteId} onSpriteChange={(id) => spriteId.set(id)} custom={custom} />,
          },
          { value: 'character', label: 'Character builder', content: <CharacterTool onRecolour={fineTune} /> },
          { value: 'image', label: 'Image to pixel art', content: <ImageTool onRecolour={fineTune} /> },
          { value: 'random', label: 'Random', content: <RandomTool onRecolour={fineTune} /> },
        ]}
      />
    </main>
  )
}
