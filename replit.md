# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### Student Dashboard (`/`)

A full-featured student dashboard built with React + Vite. Features:
- **Weather Widget** — real-time weather via Open-Meteo API (no API key required), tomorrow's forecast, and smart suggestions (e.g. "It's raining, bring an umbrella")
- **Interactive Calendar** — monthly calendar with event adding/removing, color-coded by type (class, assignment, exam, personal)
- **Color Theme Switcher** — 8 color themes (purple, indigo, blue, teal, green, orange, pink, rose) that shift the entire app's color palette; light/dark mode toggle
- **Tasks Widget** — task list with priority, due dates, completion tracking, and filtering
- **Classes Widget** — course schedule with progress bars and grades
- **Stats Bar** — GPA, completed assignments, pending tasks, study streak

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
