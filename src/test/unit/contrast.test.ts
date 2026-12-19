import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/app/globals.css', 'utf8')

function token(name: string) {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))
  if (!match?.[1]) throw new Error(`Token --${name} não encontrado em globals.css`)
  return match[1]
}

function luminance(hex: string) {
  const channels = hex
    .slice(1)
    .match(/../g)!
    .map((value) => parseInt(value, 16) / 255)
    .map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!
}

function contrast(foreground: string, background: string) {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a) as [number, number]
  return (lighter + 0.05) / (darker + 0.05)
}

describe('contraste dos tokens de texto e estado', () => {
  const textPairs = [
    ['foreground', 'background'],
    ['text-secondary', 'background'],
    ['text-secondary', 'card'],
    ['text-muted', 'card'],
    ['error', 'card'],
    ['primary', 'background'],
    ['primary-foreground', 'primary'],
  ] as const

  it.each(textPairs)('%s sobre %s atinge 4.5:1', (foreground, background) => {
    expect(contrast(token(foreground), token(background))).toBeGreaterThanOrEqual(4.5)
  })

  it('indicador de foco (primary) sobre fundo atinge 3:1', () => {
    expect(contrast(token('primary'), token('background'))).toBeGreaterThanOrEqual(3)
  })

  it('indicador de foco (primary) sobre superfície de card atinge 3:1', () => {
    expect(contrast(token('primary'), token('card'))).toBeGreaterThanOrEqual(3)
  })
})
