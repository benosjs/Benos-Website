import { effect } from '@benosjs/core'
import { For, Show } from '@benosjs/dom'
import type { JSX } from '@benosjs/dom'
import { Link } from '@benosjs/router'
import { Code } from '../parts'
import { pixelGeneratorRoute, pixelLibraryRoute, pixelSpriteRoute } from '../routes'
import { PixelBadge } from '../vendor/components/pixel-badge'
import { PixelButton } from '../vendor/components/pixel-button'
import {
  SPRITE_ANIMATIONS,
  animationFrame,
  animationStrip,
  findSprite,
  spriteHeight,
  spriteWidth,
  type Sprite,
} from '../vendor/sprites/index'
import { AnimationPlayer, SCALES, SpriteCanvas, downloadPng } from './canvas'

function Details(props: { sprite: Sprite }): JSX.Element {
  const sprite = props.sprite
  const width = spriteWidth(sprite)
  const height = spriteHeight(sprite)
  // The largest whole-number zoom that keeps the preview within 256 pixels.
  const zoom = Math.max(1, Math.floor(256 / Math.max(width, height)))
  const colours = Object.entries(sprite.palette)
  const source = JSON.stringify({ palette: sprite.palette, rows: sprite.rows }, null, 2)
  const animations = SPRITE_ANIMATIONS.filter((animation) => animation.id.startsWith(`${sprite.id}-`))

  return (
    <article class="px-page">
      <p class="px-back">
        <Link to={pixelLibraryRoute}>← All sprites</Link>
      </p>
      <div class="px-sprite-page">
        <div class="px-checker">
          <SpriteCanvas sprite={sprite} zoom={zoom} label={`${sprite.name} pixel art sprite`} />
        </div>
        <div>
          <h1 class="px-title" data-route-focus tabIndex={-1}>
            {sprite.name}
          </h1>
          <p class="px-card-meta">
            {width} × {height} pixels · {colours.length} colours
          </p>
          <p class="px-tags">
            {sprite.tags.map((tag) => (
              <PixelBadge>{tag}</PixelBadge>
            ))}
          </p>

          <h2>Download PNG</h2>
          <p class="px-actions">
            {SCALES.map((scale) => (
              <PixelButton
                variant={scale === 4 ? 'primary' : 'default'}
                onClick={() => void downloadPng(sprite, scale, `${sprite.id}-${scale}x.png`)}
              >
                {scale}x ({width * scale} × {height * scale})
              </PixelButton>
            ))}
          </p>
          <p class="px-note">
            <Link to={pixelGeneratorRoute} search={{ sprite: sprite.id }}>
              Recolour this sprite →
            </Link>
          </p>

          <h2>Palette</h2>
          <ul class="px-palette">
            {colours.map(([, colour]) => (
              <li>
                <span class="px-swatch" style={`background: ${colour}`} />
                <code>{colour}</code>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {animations.length > 0 && (
        <>
          <h2>Animations</h2>
          <ul class="px-animations">
            {animations.map((animation) => (
              <li>
                <div class="px-checker px-checker--small">
                  <AnimationPlayer
                    frames={animation.frames.map((_, index) => animationFrame(animation, index))}
                    frameMs={animation.frameMs}
                    zoom={6}
                    label={animation.name}
                  />
                </div>
                <div>
                  <h3>{animation.name}</h3>
                  <p class="px-card-meta">
                    {animation.frames.length} frames in a strip · {animation.frameMs} ms each
                  </p>
                  <p class="px-actions">
                    {SCALES.map((scale) => (
                      <PixelButton
                        size="small"
                        onClick={() => void downloadPng(animationStrip(animation), scale, `${animation.id}-${scale}x.png`)}
                      >
                        Strip {scale}x
                      </PixelButton>
                    ))}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>Source</h2>
      <p class="px-note">
        Every sprite is a text map and a palette: each character is one pixel, looked up in the palette, and a dot is
        transparent.
      </p>
      <div class="px-source">
        <Code text={source} label={`${sprite.name} source`} />
      </div>
    </article>
  )
}

/** The page for one sprite. */
export default function PixelSprite(): JSX.Element {
  const match = pixelSpriteRoute.match()
  const found = () => findSprite(match.params().id)

  effect(() => {
    const sprite = found()
    document.title = sprite ? `${sprite.name} pixel art sprite — Benos` : 'Not found — Benos'
  })

  return (
    <main>
      <Show
        when={found()}
        fallback={
          <div class="px-page">
            <h1 class="px-title" data-route-focus tabIndex={-1}>
              No such sprite
            </h1>
            <p>
              <Link to={pixelLibraryRoute}>See all sprites</Link>
            </p>
          </div>
        }
      >
        <For each={found() ? [found() as Sprite] : []} by={(sprite) => sprite.id}>
          {(sprite) => <Details sprite={sprite()} />}
        </For>
      </Show>
    </main>
  )
}
