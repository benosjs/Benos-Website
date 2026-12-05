import type { Sprite } from './format.js'

/**
 * Turning a model's answer into a sprite. The model is asked for a palette and rows
 * in the shared format; this checks the answer and tidies small slips, so one stray
 * character does not waste a paid generation.
 */

/** The shape the model is asked to return. */
export interface AiSpriteReply {
  name: string
  palette: Array<{ char: string; colour: string }>
  rows: string[]
}

export const AI_SIZES = [16, 32] as const
export type AiSize = (typeof AI_SIZES)[number]

export const AI_MAX_COLOURS = 16
export const AI_PROMPT_MAX_LENGTH = 200

export type AiSpriteResult =
  { ok: true; sprite: Sprite } | { ok: false; reason: string }

/**
 * Builds a sprite from a reply, or says why it cannot be used.
 *
 * Tidied quietly: rows a little too long or short, a few characters with no palette
 * entry, palette entries nothing uses, uppercase colours. Rejected: the wrong number
 * of rows by more than a couple, mostly unknown characters, or a nearly empty picture.
 */
export function spriteFromReply(
  reply: AiSpriteReply,
  size: AiSize,
): AiSpriteResult {
  const palette: Record<string, string> = {}
  for (const entry of reply.palette) {
    const colour = entry.colour.trim().toLowerCase()
    if (
      [...entry.char].length !== 1 ||
      entry.char === '.' ||
      entry.char === ' '
    )
      continue
    if (!/^#[0-9a-f]{6}$/.test(colour)) continue
    if (!(entry.char in palette)) palette[entry.char] = colour
  }
  if (Object.keys(palette).length === 0)
    return { ok: false, reason: 'The palette had no usable colours.' }
  if (Object.keys(palette).length > AI_MAX_COLOURS)
    return {
      ok: false,
      reason: `The palette had more than ${AI_MAX_COLOURS} colours.`,
    }

  if (Math.abs(reply.rows.length - size) > 2) {
    return {
      ok: false,
      reason: `Expected ${size} rows but got ${reply.rows.length}.`,
    }
  }

  let unknown = 0
  let filled = 0
  const blank = '.'.repeat(size)
  const rows = [
    ...reply.rows.slice(0, size),
    ...Array<string>(Math.max(0, size - reply.rows.length)).fill(blank),
  ].map((row) => {
    const chars = [...row].slice(0, size)
    while (chars.length < size) chars.push('.')
    return chars
      .map((char) => {
        if (char === '.' || char === ' ') return '.'
        if (char in palette) {
          filled++
          return char
        }
        unknown++
        return '.'
      })
      .join('')
  })

  if (unknown > filled * 0.1)
    return {
      ok: false,
      reason: 'Too many pixels used characters that were not in the palette.',
    }
  if (filled < size * size * 0.05)
    return { ok: false, reason: 'The picture came back almost empty.' }

  const used = new Set(rows.join(''))
  const usedPalette = Object.fromEntries(
    Object.entries(palette).filter(([char]) => used.has(char)),
  )
  const name =
    reply.name.replace(/\s+/g, ' ').trim().slice(0, 40) || 'AI sprite'
  return {
    ok: true,
    sprite: {
      id: 'ai-sprite',
      name,
      tags: ['generated', 'ai'],
      palette: usedPalette,
      rows,
    },
  }
}

/** Removes control characters and squeezes whitespace in what the visitor typed. */
export function cleanPrompt(text: string): string {
  const printable = [...text]
    .map((char) => {
      const code = char.charCodeAt(0)
      return code < 32 || code === 127 ? ' ' : char
    })
    .join('')
  return printable.replace(/\s+/g, ' ').trim()
}
