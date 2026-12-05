import { effect, onCleanup, onMount, signal } from '@benosjs/core'
import type { JSX } from '@benosjs/dom'
import { PixelButton } from '../vendor/components/pixel-button'
import { PixelField } from '../vendor/components/pixel-input'
import { PixelSelect } from '../vendor/components/pixel-select'
import { renderSprite, spriteHeight, spriteWidth, type Sprite } from '../vendor/sprites/index'

/** The sizes a sprite can be downloaded at. */
export const SCALES = [1, 2, 4, 8] as const

function paint(canvas: HTMLCanvasElement, sprite: Sprite, zoom: number): void {
  const bitmap = renderSprite(sprite)
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  canvas.style.width = `${bitmap.width * zoom}px`
  canvas.style.height = `${bitmap.height * zoom}px`
  canvas
    .getContext('2d')
    ?.putImageData(new ImageData(new Uint8ClampedArray(bitmap.data), bitmap.width, bitmap.height), 0, 0)
}

/** Draws a sprite at a whole-number zoom, and redraws whenever the sprite or zoom changes. */
export function SpriteCanvas(props: { sprite: Sprite; zoom: number; label?: string }): JSX.Element {
  let canvas: HTMLCanvasElement | undefined
  // The effect follows later changes; the mount draw covers the first, before the canvas exists.
  effect(() => {
    const sprite = props.sprite
    const zoom = props.zoom
    if (canvas) paint(canvas, sprite, zoom)
  })
  onMount(() => {
    if (canvas) paint(canvas, props.sprite, props.zoom)
  })

  return (
    <canvas
      class="px-sprite"
      role="img"
      aria-label={props.label ?? ''}
      ref={(element: HTMLCanvasElement) => {
        canvas = element
      }}
    />
  )
}

/** Plays frames in a loop. Stays on the first frame for people who prefer reduced motion. */
export function AnimationPlayer(props: { frames: Sprite[]; frameMs: number; zoom: number; label: string }): JSX.Element {
  const index = signal(0)
  onMount(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => index.set((index() + 1) % props.frames.length), props.frameMs)
    onCleanup(() => window.clearInterval(timer))
  })
  return <SpriteCanvas sprite={props.frames[index() % props.frames.length] ?? props.frames[0]!} zoom={props.zoom} label={props.label} />
}

function save(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

/** Saves a sprite as a PNG file from the browser, enlarged by a whole-number scale. */
export async function downloadPng(sprite: Sprite, scale: number, filename: string): Promise<void> {
  const bitmap = renderSprite(sprite, scale)
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser cannot draw to a canvas')
  context.putImageData(new ImageData(new Uint8ClampedArray(bitmap.data), bitmap.width, bitmap.height), 0, 0)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('The image could not be encoded')
  save(blob, filename)
}

export function downloadText(text: string, filename: string, type: string): void {
  save(new Blob([text], { type }), filename)
}

/** A size picker and download button, shared by the generator's tools. */
export function ExportBar(props: { sprite: Sprite; filename: string }): JSX.Element {
  const scale = signal(4)
  const failed = signal(false)

  async function download() {
    try {
      failed.set(false)
      await downloadPng(props.sprite, scale(), `${props.filename}-${scale()}x.png`)
    } catch {
      failed.set(true)
    }
  }

  return (
    <div class="px-export">
      <PixelField label="Download size">
        <PixelSelect onChange={(event) => scale.set(Number(event.currentTarget.value))}>
          {SCALES.map((value) => (
            <option value={value} selected={value === 4}>
              {value}x ({spriteWidth(props.sprite) * value} × {spriteHeight(props.sprite) * value})
            </option>
          ))}
        </PixelSelect>
      </PixelField>
      <PixelButton variant="primary" onClick={download}>
        Download PNG
      </PixelButton>
      <p class="benos-pixel-hint benos-pixel-hint--error" role="alert" hidden={!failed()}>
        The download did not start. Try again, or use a different browser.
      </p>
    </div>
  )
}
