import type { CSSProperties } from 'react'
import type { Product } from '@/entities/catalog'

/**
 * Turns a product's `art` hints from catalog.json into classes. The catalog
 * names a preset; the class lists live here, so no product id appears in code.
 */
const imagePresets = {
  zoom: 'scale-150 tab:scale-100',
  wide: 'md:-translate-x-5 md:translate-y-2.5 md:scale-x-150 md:scale-y-[1.3] tab:origin-top tab:translate-0 tab:scale-[1.35]',
} as const

const bodyPresets = {
  offset: 'md:pt-[21px] tab:pt-0',
} as const

export interface CardArt {
  minHeight: string
  style: CSSProperties
  image?: string
  body?: string
}

export function cardArt(product: Product): CardArt {
  const art = product.art
  return {
    minHeight: 'min-h-[var(--card-min-h,159px)]',
    style: art?.cardMinHeight ? ({ '--card-min-h': `${art.cardMinHeight}px` } as CSSProperties) : {},
    image: art?.image && imagePresets[art.image],
    body: art?.body && bodyPresets[art.body],
  }
}
