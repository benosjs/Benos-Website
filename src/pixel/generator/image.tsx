import { computed, signal } from '@benosjs/core'
import { Show } from '@benosjs/dom'
import type { JSX } from '@benosjs/dom'
import { ExportBar, SpriteCanvas } from '../sprites/canvas'
import { PixelButton } from '../vendor/components/pixel-button'
import { PixelField } from '../vendor/components/pixel-input'
import { PixelSelect } from '../vendor/components/pixel-select'
import {
  FIXED_PALETTES,
  pixelate,
  spriteHeight,
  spriteWidth,
  type Bitmap,
  type Dither,
  type Sprite,
} from '../vendor/sprites/index'

const SIZES = [16, 24, 32, 48, 64]
const COLOUR_COUNTS = [4, 8, 16, 32]
/** Images are scaled down to this before converting; more detail than this is never used. */
const MAX_SIDE = 512

function canvasToBitmap(canvas: HTMLCanvasElement): Bitmap {
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('This browser cannot draw to a canvas')
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
  return { width: canvas.width, height: canvas.height, data }
}

/** Reads an image file chosen by the visitor into pixels. Nothing is uploaded anywhere. */
async function loadImageFile(file: File): Promise<Bitmap> {
  if (!file.type.startsWith('image/')) throw new Error('That file is not an image.')
  let image: ImageBitmap
  try {
    image = await createImageBitmap(file)
  } catch {
    throw new Error('That image could not be read. Try a PNG or JPEG.')
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  canvas.getContext('2d', { willReadFrequently: true })?.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return canvasToBitmap(canvas)
}

/** A small drawn scene to try the tool with: a sunset over hills, with soft gradients. */
function sampleImage(): Bitmap {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 192
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('This browser cannot draw to a canvas')
  const sky = context.createLinearGradient(0, 0, 0, 150)
  sky.addColorStop(0, '#2d2a6e')
  sky.addColorStop(0.55, '#c8553d')
  sky.addColorStop(1, '#ffd07b')
  context.fillStyle = sky
  context.fillRect(0, 0, 256, 192)
  const sun = context.createRadialGradient(170, 118, 4, 170, 118, 46)
  sun.addColorStop(0, '#fff4d6')
  sun.addColorStop(0.5, '#ffd07b')
  sun.addColorStop(1, 'rgba(255, 208, 123, 0)')
  context.fillStyle = sun
  context.fillRect(110, 60, 120, 120)
  const hill = (colour: string, base: number, height: number, shift: number) => {
    context.fillStyle = colour
    context.beginPath()
    context.moveTo(0, 192)
    for (let x = 0; x <= 256; x += 4) context.lineTo(x, base - Math.sin((x + shift) / 38) * height - Math.sin((x + shift) / 13) * 3)
    context.lineTo(256, 192)
    context.fill()
  }
  hill('#5a3d6b', 140, 16, 20)
  hill('#3a2a55', 158, 12, 90)
  hill('#1f1a38', 176, 9, 160)
  return canvasToBitmap(canvas)
}

/** Turn an image into pixel art: choose a size, a palette and whether to dither. */
export function ImageTool(props: { onRecolour: (sprite: Sprite) => void }): JSX.Element {
  const source = signal<Bitmap | null>(null)
  const error = signal<string | null>(null)
  const size = signal(32)
  const paletteId = signal('auto-16')
  const dither = signal<Dither>('none')
  let fileInput: HTMLInputElement | undefined
  let sourceCanvas: HTMLCanvasElement | undefined

  const sprite = computed<Sprite | null>(() => {
    const bitmap = source()
    if (!bitmap) return null
    const fixed = FIXED_PALETTES.find((palette) => palette.id === paletteId())
    return {
      ...pixelate(bitmap, { size: size(), dither: dither(), palette: fixed ? fixed.colours : Number(paletteId().replace('auto-', '')) }),
      name: 'Pixel art',
    }
  })

  function show(bitmap: Bitmap) {
    source.set(bitmap)
    error.set(null)
    // Draw the original beside the result, once its canvas exists.
    queueMicrotask(() => {
      if (!sourceCanvas) return
      sourceCanvas.width = bitmap.width
      sourceCanvas.height = bitmap.height
      sourceCanvas.getContext('2d')?.putImageData(new ImageData(new Uint8ClampedArray(bitmap.data), bitmap.width, bitmap.height), 0, 0)
    })
  }

  async function open(file: File | undefined) {
    if (!file) return
    try {
      show(await loadImageFile(file))
    } catch (problem) {
      error.set(problem instanceof Error ? problem.message : 'That image could not be read.')
    }
  }

  const chooser = () => (
    <div class="px-options">
      <PixelButton variant={source() ? 'default' : 'primary'} onClick={() => fileInput?.click()}>
        {source() ? 'Choose another image' : 'Choose an image'}
      </PixelButton>
      <PixelButton data-testid="image-sample" onClick={() => show(sampleImage())}>
        Try a sample
      </PixelButton>
    </div>
  )

  return (
    <div
      onDragover={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        void open(event.dataTransfer?.files[0])
      }}
    >
      <input
        type="file"
        accept="image/*"
        hidden
        ref={(element: HTMLInputElement) => {
          fileInput = element
        }}
        onChange={(event) => {
          void open(event.currentTarget.files?.[0])
          event.currentTarget.value = ''
        }}
      />
      <p class="benos-pixel-hint benos-pixel-hint--error" role="alert" hidden={error() === null}>
        {error()}
      </p>

      <Show
        when={sprite()}
        fallback={
          <div class="px-drop">
            <p>Drop an image here, or choose one. It stays on your device and is never uploaded.</p>
            {chooser()}
          </div>
        }
      >
        <div class="px-tool">
          <div class="px-tool-preview">
            <div class="px-checker">
              <SpriteCanvas
                sprite={sprite() as Sprite}
                zoom={Math.max(1, Math.floor(256 / Math.max(spriteWidth(sprite() as Sprite), spriteHeight(sprite() as Sprite))))}
                label="Your image as pixel art"
              />
            </div>
            <p class="px-hint" data-testid="image-note">
              {spriteWidth(sprite() as Sprite)} × {spriteHeight(sprite() as Sprite)} pixels,{' '}
              {Object.keys((sprite() as Sprite).palette).length} colours
            </p>
            <div class="px-options">
              <PixelButton onClick={() => props.onRecolour(sprite() as Sprite)}>Fine-tune colours</PixelButton>
            </div>
            <ExportBar sprite={sprite() as Sprite} filename="pixel-art" />
          </div>

          <div class="px-tool-controls">
            <div>
              <h3>Your image</h3>
              <canvas
                class="px-source-image"
                role="img"
                aria-label="Your image"
                ref={(element: HTMLCanvasElement) => {
                  sourceCanvas = element
                }}
              />
            </div>
            {chooser()}

            <PixelField label="Size" hint="The longer side of the result, in pixels.">
              <PixelSelect data-testid="image-size" onChange={(event) => size.set(Number(event.currentTarget.value))}>
                {SIZES.map((value) => (
                  <option value={value} selected={value === 32}>
                    {value} pixels
                  </option>
                ))}
              </PixelSelect>
            </PixelField>

            <PixelField label="Palette">
              <PixelSelect data-testid="image-palette" onChange={(event) => paletteId.set(event.currentTarget.value)}>
                <optgroup label="From the image">
                  {COLOUR_COUNTS.map((count) => (
                    <option value={`auto-${count}`} selected={count === 16}>
                      Best {count} colours
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Fixed">
                  {FIXED_PALETTES.map((palette) => (
                    <option value={palette.id}>
                      {palette.name} ({palette.colours.length})
                    </option>
                  ))}
                </optgroup>
              </PixelSelect>
            </PixelField>

            <PixelField label="Dithering" hint="Mixes pixels of two colours to suggest the shades in between.">
              <PixelSelect data-testid="image-dither" onChange={(event) => dither.set(event.currentTarget.value as Dither)}>
                <option value="none">None</option>
                <option value="ordered">Ordered pattern</option>
                <option value="diffusion">Smooth</option>
              </PixelSelect>
            </PixelField>
          </div>
        </div>
      </Show>
    </div>
  )
}
