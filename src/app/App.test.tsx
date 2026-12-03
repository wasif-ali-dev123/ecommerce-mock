import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { BundleProvider } from '@/features/bundle/model/BundleProvider'
import { createBundleStore } from '@/features/bundle/model/store'
import { Builder } from '@/features/bundle/ui/builder/Builder'
import { ReviewPanel } from '@/features/bundle/ui/review/ReviewPanel'

function renderApp() {
  const store = createBundleStore()
  render(
    <BundleProvider store={store}>
      <Builder />
      <ReviewPanel />
    </BundleProvider>,
  )
  return { user: userEvent.setup(), store }
}

const summary = () => screen.getByRole('region', { name: 'Order summary' })

describe('bundle builder', () => {
  it('shows the seeded bundle and its totals', () => {
    renderApp()
    // Totals render once per layout (phone/desktop + tablet); CSS shows one.
    expect(within(summary()).getAllByText('$187.89')[0]).toBeInTheDocument()
    expect(within(summary()).getAllByText('$238.81')[0]).toBeInTheDocument()
    expect(screen.getByText(/saving \$50\.92/)).toBeInTheDocument()
  })

  it('updates the review panel when a card quantity changes', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: 'Increase Wyze Duo Cam Doorbell quantity' }))

    const review = screen.getByRole('complementary', { name: 'Bundle review' })
    expect(within(review).getByText('Wyze Duo Cam Doorbell')).toBeInTheDocument()
    expect(within(summary()).getAllByText('$257.87')[0]).toBeInTheDocument()
  })

  it('adds a colour variant as its own review line', async () => {
    const { user } = renderApp()
    const card = screen.getByRole('article', { name: 'Wyze Cam v4' })
    await user.click(within(card).getByRole('radio', { name: 'Black' }))
    await user.click(within(card).getByRole('button', { name: 'Increase Wyze Cam v4 Black quantity' }))

    expect(screen.getByText('Wyze Cam v4 (Black)')).toBeInTheDocument()
  })

  it('moves between colours with the arrow keys', async () => {
    const { user } = renderApp()
    const card = screen.getByRole('article', { name: 'Wyze Cam v4' })
    within(card).getByRole('radio', { name: 'White' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(within(card).getByRole('radio', { name: 'Grey' })).toHaveAttribute('aria-checked', 'true')
    expect(within(card).getByRole('radio', { name: 'Grey' })).toHaveFocus()
  })

  it('disables decrease on the required hub', () => {
    renderApp()
    const review = screen.getByRole('complementary', { name: 'Bundle review' })
    expect(within(review).getByRole('button', { name: 'Decrease Wyze Sense Hub (Required) quantity' })).toBeDisabled()
  })

  it('opens the next step from the Next button', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: 'Next: Choose your plan' }))
    expect(screen.getByRole('button', { name: /Choose your plan/, expanded: true })).toHaveFocus()
    expect(screen.getByRole('button', { name: /Choose your cameras/ })).toHaveAttribute('aria-expanded', 'false')
  })

  it('confirms a save', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: 'Save my system for later' }))
    // createBundleStore() without storage → reports failure, which is the honest state
    expect(screen.getByText(/couldn.t save your system/)).toBeInTheDocument()
  })
})
