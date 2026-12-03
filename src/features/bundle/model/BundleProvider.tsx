import { useState, type ReactNode } from 'react'
import { BundleContext } from './context'
import { createBrowserBundleStore, type BundleStoreApi } from './store'

export function BundleProvider({ children, store }: { children: ReactNode; store?: BundleStoreApi }) {
  const [api] = useState(() => store ?? createBrowserBundleStore())
  return <BundleContext value={api}>{children}</BundleContext>
}
