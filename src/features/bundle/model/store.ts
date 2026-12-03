import { createStore } from 'zustand/vanilla'
import { catalog, productById, seed, type StepId } from '@/entities/catalog'
import {
  browserStorage,
  readSnapshot,
  writeSnapshot,
  type KeyValueStorage,
  type Selection,
} from './persistence'
import { clamp, lineKey, variantBounds, type LineKey } from './quantity'

export type SaveStatus = 'idle' | 'saved' | 'failed'

export interface BundleState extends Selection {
  saveStatus: SaveStatus
  checkoutRequested: boolean
}

export interface BundleActions {
  toggleStep(step: StepId): void
  goToStep(step: StepId): void
  chooseVariant(productId: string, variantId: string): void
  step(productId: string, variantId: string, delta: 1 | -1): void
  save(): void
  checkout(): void
}

export type BundleStore = BundleState & BundleActions

export interface BundleStoreOptions {
  storage?: KeyValueStorage | null
  now?: () => Date
}

const stepIds = new Set<StepId>(catalog.categories.map((c) => c.id))

export function seededSelection(): Selection {
  const activeVariant: Record<string, string> = {}
  const quantities: Record<LineKey, number> = {}
  for (const entry of seed.products) {
    activeVariant[entry.productId] = entry.activeVariantId
    for (const [variantId, qty] of Object.entries(entry.quantities)) {
      quantities[lineKey(entry.productId, variantId)] = qty
    }
  }
  return { openStep: seed.openStepId, activeVariant, quantities }
}

export function createBundleStore({ storage = null, now = () => new Date() }: BundleStoreOptions = {}) {
  return createStore<BundleStore>()((set, get) => ({
    ...readSnapshot(storage, seededSelection()),
    saveStatus: 'idle',
    checkoutRequested: false,

    toggleStep: (step) => {
      if (!stepIds.has(step)) return
      set((s) => ({ openStep: s.openStep === step ? null : step, saveStatus: 'idle' }))
    },

    goToStep: (step) => {
      if (!stepIds.has(step) || get().openStep === step) return
      set({ openStep: step, saveStatus: 'idle' })
    },

    chooseVariant: (productId, variantId) => {
      const product = productById.get(productId)
      if (!product?.variants.some((v) => v.id === variantId)) return
      if (get().activeVariant[productId] === variantId) return
      set((s) => ({ activeVariant: { ...s.activeVariant, [productId]: variantId }, saveStatus: 'idle' }))
    },

    step: (productId, variantId, delta) => {
      const product = productById.get(productId)
      if (!product?.quantityEditable || !product.variants.some((v) => v.id === variantId)) return

      const { quantities } = get()
      const key = lineKey(productId, variantId)
      const current = quantities[key] ?? 0
      const next = clamp(current + delta, variantBounds(product, variantId, quantities))
      if (next === current) return

      set({ quantities: { ...quantities, [key]: next }, saveStatus: 'idle', checkoutRequested: false })
    },

    save: () => {
      if (!storage) return set({ saveStatus: 'failed' })
      const { openStep, activeVariant, quantities } = get()
      try {
        writeSnapshot(storage, { openStep, activeVariant, quantities }, now())
        set({ saveStatus: 'saved' })
      } catch {
        set({ saveStatus: 'failed' })
      }
    },

    checkout: () => set({ checkoutRequested: true }),
  }))
}

export type BundleStoreApi = ReturnType<typeof createBundleStore>

/** Step 1 is open on load at every width (brief requirement). */
export const createBrowserBundleStore = () => createBundleStore({ storage: browserStorage() })
