# GhostHub

A premium mobile-friendly AI-assisted developer suite with Phantom Patch, Spectral Diff, Anchor Lock, Ghost Memory, and Council Health modules.

## Run & Operate

- `pnpm --filter @workspace/ghosthub run dev` — run the frontend (Vite, port assigned by workflow)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, shadcn/ui, wouter routing
- Backend: Express 5
- AI Providers: Groq, Gemini (Google), SambaNova (all via saved keys — no hardcoded secrets)
- Storage: File-based JSON persistence (`artifacts/api-server/data/`)
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for API contracts
- `lib/api-client-react/` — generated React Query hooks
- `lib/api-zod/` — generated Zod schemas
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/lib/providers.ts` — AI provider wrappers (Groq, Gemini, SambaNova, OpenClaw)
- `artifacts/api-server/src/lib/persistence.ts` — file-based JSON storage
- `artifacts/api-server/data/` — persisted JSON data (api_keys, patch_sessions, diff_history, memory, etc.)
- `artifacts/ghosthub/src/pages/` — frontend page components
- `artifacts/ghosthub/src/components/layout.tsx` — sidebar + mobile navigation
- `artifacts/ghosthub/public/assets/branding/logo.PNG` — **place official logo here**

## Architecture decisions

- No database dependency — all persistence is lightweight JSON files on disk, appropriate for a developer tool
- OpenAPI-first: all API contracts are defined in openapi.yaml before implementation
- OpenClaw is an internal Gemini-only multi-step reasoning mode, not a separate provider or API key
- AI keys are stored server-side only and never returned to the frontend in full — the frontend only receives boolean `true/false` per provider
- Fallback chain: Groq → Gemini → local analysis ensures the app never crashes when providers are unavailable

## Product

- **Dashboard** — overview stats, council health chip, recent activity feed
- **Phantom Patch** — paste raw errors → AI normalizes, isolates cause, scores confidence, suggests patches (Groq→Gemini→SambaNova, or OpenClaw mode)
- **Spectral Diff** — paste git diff → AI generates 3 narrative formats: Technical, Casual, Launch Hype (Gemini primary, Groq fallback)
- **Anchor Lock** — release readiness checklist, semantic release note generator, LOCK WORKSPACE action
- **Council Settings** — masked API key management for Gemini, Groq, SambaNova
- **Ghost Memory** — browse and delete persisted logs, diffs, patches
- **Council Health** — live health checks against each provider when keys are configured

## User preferences

- Logo path: `artifacts/ghosthub/public/assets/branding/logo.PNG` — drop file here to activate branding
- Developer: Adil Husain — only shown in About/Footer areas
- UI: white/near-white background, colorful gradient header, premium minimal feel — no hacker/neon theme

## Gotchas

- After any OpenAPI spec change: run `pnpm --filter @workspace/api-spec run codegen` before editing routes or frontend
- Do not call `pnpm run dev` at workspace root — use workflow restart or individual filters
- The `data/` directory is created automatically on first run — do not commit it
- Logo renders with `brightness-0 invert` filter in the gradient header (so it appears white); on white backgrounds it renders normally

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
