import { useState } from 'react'
import { builderSteps, productsForStep, type Category, type Product } from '@/entities/catalog'
import { useBundle } from '@/features/bundle/model/context'
import { useSelectedCount } from '@/features/bundle/model/hooks'
import { cx } from '@/shared/lib/cx'
import { ProductCard } from './ProductCard'
import { ProductDialog } from './ProductDialog'
import { ProductRow } from './ProductRow'
import { StepAccordion } from './StepAccordion'

function CameraGrid({ products }: { products: Product[] }) {
  const [details, setDetails] = useState<Product | null>(null)
  const oddOneOut = products.length % 2 === 1 ? products.length - 1 : -1

  return (
    <>
      {/* phone: 1 col · desktop: 2 cols (last odd card centred) · tablet: 5 across */}
      <div className="grid grid-cols-1 gap-[15px] px-[15px] pt-2.5 md:grid-cols-2 tab:grid-cols-5 tab:pt-[15px]">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            onLearnMore={setDetails}
            className={cx(
              index === oddOneOut &&
                'md:col-span-2 md:w-[min(360px,calc((100%-15px)/2))] md:justify-self-center tab:col-span-1 tab:w-auto tab:justify-self-stretch',
            )}
          />
        ))}
      </div>
      <ProductDialog product={details} onClose={() => setDetails(null)} />
    </>
  )
}

function ProductRows({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-1 gap-[15px] px-[15px] pt-[15px] md:grid-cols-2">
      {products.map((product) => (
        <ProductRow key={product.id} product={product} />
      ))}
    </div>
  )
}

function Step({ step }: { step: Category }) {
  const open = useBundle((s) => s.openStep === step.id)
  const toggleStep = useBundle((s) => s.toggleStep)
  const goToStep = useBundle((s) => s.goToStep)
  const selectedCount = useSelectedCount(step.id)
  const nextStep = builderSteps.find((s) => s.id === step.nextStepId)
  const products = productsForStep(step.id)

  return (
    <StepAccordion
      step={step}
      totalSteps={builderSteps.length}
      open={open}
      selectedCount={selectedCount}
      onToggle={() => toggleStep(step.id)}
      next={
        nextStep && {
          label: nextStep.title,
          onClick: () => {
            goToStep(nextStep.id)
            document.getElementById(`step-${nextStep.id}-header`)?.focus()
          },
        }
      }
    >
      {step.id === 'cameras' ? <CameraGrid products={products} /> : <ProductRows products={products} />}
    </StepAccordion>
  )
}

export function Builder() {
  return (
    <div className="mx-auto flex w-full max-w-builder flex-col md:gap-[13px] xl:max-w-none tab:max-w-none">
      {builderSteps.map((step) => (
        <Step key={step.id} step={step} />
      ))}
    </div>
  )
}
