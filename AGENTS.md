# Agent instructions (Storyhero)

This repository is a **pnpm + Turborepo** monorepo. Prefer **English** for code, filenames, comments, and commits.

## Boundaries

- **Domain and business rules** live in NestJS services, domain helpers, and worker processors — **not** in React components or Next.js route handlers beyond HTTP mapping.
- **External systems** (payments, email, print, AI, object storage, secrets backends) are accessed only through **adapters** implementing shared interfaces; core logic must not import vendor SDKs directly.
- **Secrets**: never log or return raw secret values. Admin-only mutations for integration keys; encrypted at rest; masked in API responses.

## Conventions

- TypeScript strict mode; Zod (API) and shared types in `packages/types` / generated SDK.
- Small modules; avoid files over ~400 lines without strong reason.
- Migrations via Prisma; seed data for local development.

## Testing

- Add real tests with Phase 7 scope: unit tests for services, integration tests for API modules, Playwright for critical flows.

## Where to extend

- Customer UX: `apps/web`
- Admin UX: `apps/admin`
- HTTP API + auth/RBAC: `apps/api`
- Long-running jobs: `apps/worker` + BullMQ queues

When unsure, read `docs/architecture/overview.md` and the nearest ADR.
