# API contracts

REST + **OpenAPI** (`/docs` on the API). Error model: consistent JSON with `code`, `message`, optional `details` (validation).

## Conventions

- **Public routes** under standard paths (`/auth/*`, `/stories`, `/uploads`, `/orders`, …).
- **Admin routes** under `/admin/*` with RBAC guards and audit on mutating calls.
- **Webhooks** under `/webhooks/*` with signature verification per provider.
- **Pagination:** cursor or offset/limit; documented per list endpoint.
- **Idempotency:** payment and destructive admin actions use idempotency keys where required.

Generated **TypeScript client** in `packages/sdk` should track the OpenAPI spec in CI (Phase 7).
