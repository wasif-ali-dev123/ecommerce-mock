/** Every SVG under src/assets, keyed by its path relative to that folder. */
const files = import.meta.glob<string>('../../assets/**/*.svg', {
  eager: true,
  import: 'default',
  query: '?url',
})

const byPath = new Map(
  Object.entries(files).map(([file, url]) => [file.replace('../../assets/', ''), url]),
)

export function assetUrl(path: string): string {
  const url = byPath.get(path)
  if (!url) throw new Error(`Missing asset "${path}"`)
  return url
}

export function hasAsset(path: string): boolean {
  return byPath.has(path)
}
