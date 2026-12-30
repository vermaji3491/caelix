# Caelix — Premium Digital Invitation Platform

Premium digital invitation platform prototype (Next.js 16, React, TypeScript, Tailwind CSS, Zod).

The codebase is organized into two layers:

## `frontend/` — UI layer

- `app/` — Next.js App Router pages and layouts (storefront, editor, checkout, dashboard, admin)
- `components/` — React components grouped by feature (editor, product previews, dashboard, checkout, etc.)
- `lib/` — presentation helpers only (`utils.ts` class merging, `format.ts` display formatting, `product-page.tsx` shared product landing renderer)
- `public/` — static assets and images

## `backend/` — domain & data layer

- `lib/catalog.ts` — catalog facade / data access
- `lib/filters.ts` — catalog filter parsing
- `lib/types.ts` — shared domain types
- `lib/templates/` — template domain models, Zod schemas, families, repository, legacy adapter
- `lib/invitations/` — invitation content/design/project models, validation, preview logic, draft persistence (localStorage), autosave
- `lib/commerce/` — pricing, money, package models
- `lib/data/` — seed data (15 templates, demo account data)

## Root

Project configuration (`package.json`, `tsconfig.json`, `next.config.mjs`, etc.) and `tests/` (node:test suite).

> **Note:** this is a logical code-organization split of a Next.js application, not a runnable client/server separation. Imports use the `@/` alias and assume the original flat layout; path aliases would need updating for the app to build from this structure.
