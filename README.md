# ecommerce-mock

A multi-step security-bundle builder with a live review panel, built to the
supplied Figma file.

## Stack

| | |
| --- | --- |
| UI | React 19.3 with the React Compiler |
| Build | Vite 8 (Rolldown) |
| Styling | Tailwind CSS 4.3, CSS-first tokens in `src/styles/index.css` |
| State | Zustand 5 (vanilla store behind React context) |
| Validation | Zod 4 schemas for the catalog, seed and saved snapshots |
| Tests | Vitest 5, Testing Library, jsdom |
| Lint/types | ESLint 10 + typescript-eslint strict, TypeScript 6 strict |

## Scripts

Requires Node 22.12+, 24 or 26+ (see `.nvmrc`).

```bash
git clone https://github.com/wasif-ali-dev123/ecommerce-mock.git && cd ecommerce-mock
npm ci
npm run dev        # http://localhost:5173
npm test
npm run lint
npm run typecheck
npm run build
```

## Structure

```
src/
  app/                    page shell + integration tests
  entities/catalog/       JSON data, Zod schemas, asset lookup, derived lists
  features/bundle/
    model/                quantity rules, pricing, persistence, store, hooks
    ui/builder/           step accordion, product cards/rows, variant chips, dialog
    ui/review/            review panel, sections, rows, shipping, order summary
  shared/                 money formatting, class helper, Stepper, PriceTag
  styles/index.css        design tokens and breakpoints
```

Data flows one way: **catalog JSON → Zod → store → hooks → components**.
Prices are integer cents end to end and only formatted at render.

## Data

Everything on screen comes from `src/entities/catalog/data/`:

- `catalog.json`: steps, products, variants (with swatches and images), prices,
  badges, quantity limits and sort orders. Adding a product or colour means
  editing JSON only; no component names a product.
- `seed.json`: the starting selection, seeded to match the Figma frames.

Both files are checked with Zod at startup, which also confirms that every
referenced asset exists. A few product renders are framed differently from the
design, so a product can carry optional `art` hints (`image: "zoom" | "wide"`,
`body: "offset"`, `cardMinHeight`, `reviewRow: "compact"`). The JSON names a
preset, and `artDirection.ts` maps each preset to classes.

## Layout modes

Breakpoints map one-to-one onto the Figma frames:

| Viewport | Variant | Figma frame |
| --- | --- | --- |
| < 768px | base | iPhone 13 & 14 |
| 768–1199px | `tab:` | Frame 1736 (five-column cards, review below) |
| ≥ 1200px | `xl:` | Frame 1735 (builder + review side by side) |

`md:` holds what tablet and desktop share. Frame 1736 is drawn at 1440px, so
in the tablet range its sizes scale with the container (`cqw` + `clamp()`), and
the review panel stacks into one column below 1000px.

## Behaviour and decisions

- Quantity min/max apply to a product's total across colours; the required
  Sense Hub can't drop below one and the plan is locked at one.
- Step 1 is open on load at every width, as the brief requires (the iPhone frame
  shows it collapsed). A saved system restores its own open step.
- Each colour with a quantity is its own review line, e.g. "Wyze Cam v4 (Black)".
- "Save my system for later" writes a versioned snapshot to `localStorage`.
  On load it is validated and repaired against the catalog (unknown items are
  dropped, quantities clamped), falling back to the seed if it's unreadable.
- Checkout is a demo and never places an order.
- `reviewPricing` lets the review panel show a different unit price than the
  card where the design does (Wyze Cam Pan v3), so the seeded totals match
  Figma: $187.89, compare-at $238.81, saving $50.92.

## Tradeoffs and unfinished

- Gilroy and TT Norms Pro aren't bundled (licensed fonts); fallbacks render a
  little wider and change some line wraps. See `FIGMA-AUDIT.md`.
- The catalog is validated at runtime, which adds Zod (~110 KB) to the bundle.
  That buys clear errors for bad JSON and safe restore of old snapshots.
- Saving is explicit (the button), as the design suggests; unsaved changes are
  lost on reload.
- "Learn More" opens a placeholder dialog and Checkout is a demo; neither had
  content or a flow in the design.
- Frame 1736 is used for 768–1199px and scaled with `cqw`; there was no
  separate small-tablet design, so sizes in that range are interpolated.
