import { z } from 'zod'

export const stepIdSchema = z.enum(['cameras', 'plan', 'sensors', 'accessories'])
export type StepId = z.infer<typeof stepIdSchema>

const cents = z.int().nonnegative()

export const pricingSchema = z
  .object({
    currency: z.literal('USD'),
    unitPriceCents: cents,
    compareAtUnitPriceCents: cents.optional(),
    billingInterval: z.literal('month').optional(),
  })
  .refine(
    (p) => p.compareAtUnitPriceCents === undefined || p.compareAtUnitPriceCents >= p.unitPriceCents,
    { message: 'compare-at price must not be below the price' },
  )
export type Pricing = z.infer<typeof pricingSchema>

export const variantSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  imageAsset: z.string().optional(),
  swatchAsset: z.string().optional(),
  pricing: pricingSchema.optional(),
  sortOrder: z.int(),
})
export type Variant = z.infer<typeof variantSchema>

export const productSchema = z
  .object({
    id: z.string().min(1),
    categoryId: stepIdSchema,
    name: z.string().min(1),
    reviewName: z.string().optional(),
    description: z.string().optional(),
    imageAsset: z.string(),
    reviewThumbnailAsset: z.string().optional(),
    badgeText: z.string().optional(),
    learnMoreAction: z.literal('dialog').optional(),
    basePricing: pricingSchema,
    /** Price shown in the review panel when it differs from the card (as in Figma). */
    reviewPricing: pricingSchema.optional(),
    variants: z.array(variantSchema).min(1),
    quantityEditable: z.boolean(),
    minQuantity: z.int().nonnegative(),
    maxQuantity: z.int().positive().optional(),
    visibleInBuilder: z.boolean(),
    builderSortOrder: z.int(),
    reviewSortOrder: z.int(),
    /** Presentation hints from Figma; the renders are framed differently, so a few need nudging. */
    art: z
      .object({
        /** Phone/desktop card min-height in px (default 159). */
        cardMinHeight: z.int().positive().optional(),
        image: z.enum(['zoom', 'wide']).optional(),
        body: z.enum(['offset']).optional(),
        reviewRow: z.enum(['compact']).optional(),
      })
      .optional(),
  })
  .refine((p) => p.maxQuantity === undefined || p.maxQuantity >= p.minQuantity, {
    message: 'maxQuantity must be >= minQuantity',
  })
  .refine((p) => new Set(p.variants.map((v) => v.id)).size === p.variants.length, {
    message: 'variant ids must be unique',
  })
export type Product = z.infer<typeof productSchema>

export const categorySchema = z.object({
  id: stepIdSchema,
  title: z.string(),
  eyebrow: z.string(),
  reviewLabel: z.string(),
  iconAsset: z.string(),
  stepNumber: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  builderSortOrder: z.int(),
  reviewSortOrder: z.int(),
  nextStepId: stepIdSchema.optional(),
})
export type Category = z.infer<typeof categorySchema>

export const catalogSchema = z
  .object({
    schemaVersion: z.literal(1),
    catalogVersion: z.string(),
    currency: z.literal('USD'),
    categories: z.array(categorySchema).length(4),
    products: z.array(productSchema).min(1),
    shipping: z.object({
      label: z.string(),
      iconAsset: z.string(),
      actualCents: cents,
      referenceCents: cents,
      includeReferenceInCompareTotal: z.boolean(),
    }),
    financing: z.object({ label: z.string() }),
  })
  .superRefine((catalog, ctx) => {
    const ids = new Set<string>()
    for (const product of catalog.products) {
      if (ids.has(product.id)) {
        ctx.addIssue({ code: 'custom', message: `duplicate product id "${product.id}"` })
      }
      ids.add(product.id)
    }
    const stepIds = new Set(catalog.categories.map((c) => c.id))
    for (const category of catalog.categories) {
      if (category.nextStepId && !stepIds.has(category.nextStepId)) {
        ctx.addIssue({ code: 'custom', message: `unknown next step "${category.nextStepId}"` })
      }
    }
  })
export type Catalog = z.infer<typeof catalogSchema>
export type Shipping = Catalog['shipping']

export const seedSchema = z.object({
  schemaVersion: z.literal(1),
  catalogVersion: z.string(),
  openStepId: stepIdSchema.nullable(),
  products: z.array(
    z.object({
      productId: z.string(),
      activeVariantId: z.string(),
      quantities: z.record(z.string(), z.int().nonnegative()),
    }),
  ),
})
export type Seed = z.infer<typeof seedSchema>
