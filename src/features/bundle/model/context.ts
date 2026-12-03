import { createContext, use } from 'react'
import { useStore } from 'zustand'
import type { BundleStore, BundleStoreApi } from './store'

export const BundleContext = createContext<BundleStoreApi | null>(null)

export function useBundle<T>(selector: (state: BundleStore) => T): T {
  const api = use(BundleContext)
  if (!api) throw new Error('useBundle must be used inside <BundleProvider>')
  return useStore(api, selector)
}
