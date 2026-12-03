import { useEffect, useRef } from 'react'
import type { Product } from '@/entities/catalog'

/** Native modal <dialog>: focus trap, Esc and backdrop handled by the browser. */
export function ProductDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (product && !dialog.open) dialog.showModal()
    if (!product && dialog.open) dialog.close()
  }, [product])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="product-dialog-title"
      className="m-auto w-[min(420px,calc(100%-32px))] rounded-panel bg-white p-6 text-ink shadow-xl backdrop:bg-black/40"
    >
      {product && (
        <>
          <h2 id="product-dialog-title" className="font-g600 text-xl leading-tight font-semibold">
            {product.name}
          </h2>
          <p className="mt-3 font-g500 text-sm leading-copy text-secondary">{product.description}</p>
          <p className="mt-3 text-sm leading-copy text-secondary">Full product details aren&apos;t part of this build.</p>
          <form method="dialog">
            <button className="mt-6 rounded-checkout bg-brand px-5 py-3 font-g600 text-base leading-none font-semibold text-white hover:opacity-90">
              Close
            </button>
          </form>
        </>
      )}
    </dialog>
  )
}
