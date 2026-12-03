import { z } from 'zod'
import { catalog, stepIdSchema, type StepId } from '@/entities/catalog'
import { clamp, lineKey, primaryVariantId, type LineKey, type Quantities } from './quantity'

export const STORAGE_KEY = 'ecommerce-mock:v1'

export interface KeyValueStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export interface Selection {
  openStep: StepId | null
  activeVariant: Readonly<Record<string, string>>
  quantities: Quantities
}

const snapshotSchema = z.object({
  version: z.literal(1),
  catalogVersion: z.string(),
  savedAt: z.iso.datetime(),
  openStep: stepIdSchema.nullable(),
  activeVariant: z.record(z.string(), z.string()),
  quantities: z.record(z.string(), z.unknown()),
})

export function browserStorage(): KeyValueStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

export function writeSnapshot(storage: KeyValueStorage, selection: Selection, now: Date): void {
  const snapshot: z.input<typeof snapshotSchema> = {
    version: 1,
    catalogVersion: catalog.catalogVersion,
    savedAt: now.toISOString(),
    ...selection,
  }
  storage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
}

/**
 * Merge a saved snapshot onto the seed. Unknown products/variants are dropped,
 * and every product is brought back within its min/max so a stale snapshot
 * can never put the store into an invalid state.
 */
export function readSnapshot(storage: KeyValueStorage | null, fallback: Selection): Selection {
  if (!storage) return fallback

  let parsed: z.infer<typeof snapshotSchema>
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const result = snapshotSchema.safeParse(JSON.parse(raw))
    if (!result.success) return fallback
    parsed = result.data
  } catch {
    return fallback
  }

  const activeVariant = { ...fallback.activeVariant }
  const quantities: Record<LineKey, number> = { ...fallback.quantities }

  for (const product of catalog.products) {
    const saved = parsed.activeVariant[product.id]
    if (saved && product.variants.some((v) => v.id === saved)) activeVariant[product.id] = saved
    if (!product.quantityEditable) continue

    let remaining = product.maxQuantity ?? Infinity
    let total = 0
    for (const variant of product.variants) {
      const key = lineKey(product.id, variant.id)
      const value = parsed.quantities[key]
      const wanted = Number.isInteger(value) && (value as number) >= 0 ? (value as number) : (quantities[key] ?? 0)
      const kept = clamp(wanted, { min: 0, max: remaining })
      quantities[key] = kept
      remaining -= kept
      total += kept
    }
    if (total < product.minQuantity) {
      const key = lineKey(product.id, activeVariant[product.id] ?? primaryVariantId(product))
      quantities[key] = (quantities[key] ?? 0) + (product.minQuantity - total)
    }
  }

  return { openStep: parsed.openStep, activeVariant, quantities }
}
