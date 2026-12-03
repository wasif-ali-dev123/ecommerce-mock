import { describe, expect, it } from 'vitest'
import { STORAGE_KEY, type KeyValueStorage } from './persistence'
import { lineKey } from './quantity'
import { createBundleStore } from './store'

function memoryStorage(initial: Record<string, string> = {}): KeyValueStorage & { data: Record<string, string> } {
  const data = { ...initial }
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) }
}

const HUB = lineKey('wyze-sense-hub', 'default')
const CAM_BLACK = lineKey('wyze-cam-v4', 'black')

describe('bundle store', () => {
  it('starts from the seed with the cameras step open', () => {
    const store = createBundleStore()
    expect(store.getState().openStep).toBe('cameras')
    expect(store.getState().quantities[HUB]).toBe(1)
  })

  it('restores the open step that was saved', () => {
    const storage = memoryStorage()
    const first = createBundleStore({ storage })
    first.getState().goToStep('sensors')
    first.getState().save()
    expect(createBundleStore({ storage }).getState().openStep).toBe('sensors')
  })

  it('never lets a required product drop below its minimum', () => {
    const store = createBundleStore()
    store.getState().step('wyze-sense-hub', 'default', -1)
    expect(store.getState().quantities[HUB]).toBe(1)
  })

  it('ignores edits to a locked product and unknown ids', () => {
    const store = createBundleStore()
    const before = store.getState().quantities
    store.getState().step('cam-unlimited', 'default', 1)
    store.getState().step('nope', 'default', 1)
    store.getState().chooseVariant('wyze-cam-v4', 'purple')
    expect(store.getState().quantities).toBe(before)
    expect(store.getState().activeVariant['wyze-cam-v4']).toBe('white')
  })

  it('toggles and advances steps', () => {
    const store = createBundleStore()
    store.getState().toggleStep('cameras')
    expect(store.getState().openStep).toBeNull()
    store.getState().goToStep('plan')
    expect(store.getState().openStep).toBe('plan')
  })

  it('saves explicitly and restores on the next visit', () => {
    const storage = memoryStorage()
    const first = createBundleStore({ storage, now: () => new Date('2026-12-03T10:00:00Z') })
    first.getState().chooseVariant('wyze-cam-v4', 'black')
    first.getState().step('wyze-cam-v4', 'black', 1)
    expect(storage.data[STORAGE_KEY]).toBeUndefined()

    first.getState().save()
    expect(first.getState().saveStatus).toBe('saved')

    const second = createBundleStore({ storage })
    expect(second.getState().activeVariant['wyze-cam-v4']).toBe('black')
    expect(second.getState().quantities[CAM_BLACK]).toBe(1)
  })

  it('repairs a tampered snapshot instead of trusting it', () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: JSON.stringify({
        version: 1,
        catalogVersion: 'x',
        savedAt: '2026-12-03T10:00:00.000Z',
        openStep: 'plan',
        activeVariant: { 'wyze-cam-v4': 'purple' },
        quantities: { [HUB]: 0, [CAM_BLACK]: -4, [lineKey('cam-unlimited', 'default')]: 9 },
      }),
    })
    const { quantities, activeVariant, openStep } = createBundleStore({ storage }).getState()
    expect(openStep).toBe('plan')
    expect(activeVariant['wyze-cam-v4']).toBe('white')
    expect(quantities[HUB]).toBe(1)
    expect(quantities[CAM_BLACK]).toBe(0)
    expect(quantities[lineKey('cam-unlimited', 'default')]).toBe(1)
  })

  it('falls back to the seed when storage holds junk', () => {
    const store = createBundleStore({ storage: memoryStorage({ [STORAGE_KEY]: '{not json' }) })
    expect(store.getState().quantities[HUB]).toBe(1)
  })

  it('reports a failed save', () => {
    const noStorage = createBundleStore({ storage: null })
    noStorage.getState().save()
    expect(noStorage.getState().saveStatus).toBe('failed')

    const throwing = createBundleStore({
      storage: { getItem: () => null, setItem: () => { throw new Error('quota') } },
    })
    throwing.getState().save()
    expect(throwing.getState().saveStatus).toBe('failed')
  })
})
