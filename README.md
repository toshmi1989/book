# Storyhero — Personalized children’s books platform

Production-oriented monorepo for a template-based personalized children’s book SaaS: public storefront (`apps/web`), admin (`apps/admin`), NestJS API (`apps/api`), and BullMQ worker (`apps/worker`).

## Prerequisites

- Node.js 20+
- [pnpm](https://pnpm.io/) 9 (`corepack enable pnpm` or use `npx pnpm@9`)

## Quick start

```bash
cp .env.example .env
docker compose up -d
npx pnpm install
npx pnpm db:generate
npx pnpm db:migrate
npx pnpm db:seed
npx pnpm dev
```

### Local seed users (development)

| Role | Email | Password |
|------|--------|----------|
| Super admin | `superadmin@local.dev` | `SuperAdminDev123!` |
| Admin | `admin@local.dev` | `AdminDev123!` |
| Customer | `parent1@local.dev` | `CustomerDev123!` |

- **Web:** http://localhost:3000  
- **Admin:** http://localhost:3001  
- **API:** http://localhost:4000/health  
- **API OpenAPI:** http://localhost:4000/docs  

### Phase 4 API (customer)

Public: `GET /stories`, `GET /stories/:slug`.  
Authenticated customer (`Bearer` + `UserKind.CUSTOMER`): `children`, `uploads/presign|complete`, `book-projects`, `character-previews`, `orders`, `POST /checkout/session`.

### Phase 5 — queue & worker

- **BullMQ** queue `render` (see `@storyhero/contracts`): API enqueues `process-render` after creating a `RenderJob` (hero + book preview paths).
- **`apps/worker`**: consumes Redis, runs `processRenderJob` (mock completion + `JobExecutionLog`), updates `BookPreview` for `BOOK_PREVIEW_GENERATION`.
- **`.env`**: `REDIS_URL` must match between API and worker; start Redis (`docker compose`).

### Phase 6 — admin API & UI

- **Admin API** (`Bearer` + staff role): `GET /admin/dashboard` (aggregates + BullMQ counts), `GET/POST /admin/orders…`, `GET /admin/book-projects`, `GET /admin/audit-logs`, `GET/POST /admin/integrations` (secrets: **super_admin** only; AES-256-GCM with `APP_ENCRYPTION_KEY`), `POST /admin/integrations/:provider/test`.
- **Admin UI** (`apps/admin`): `/login` (staff JWT in `sessionStorage`), `/` dashboard, `/orders` table — set `NEXT_PUBLIC_API_URL` like the web app.

## Scripts

| Command | Description |
|--------|-------------|
| `npx pnpm dev` | Turborepo dev (all apps) |
| `npx pnpm build` | Production build |
| `npx pnpm lint` | Lint (placeholder on some packages until ESLint is wired) |
| `npx pnpm typecheck` | Typecheck all workspaces |
| `npx pnpm db:generate` | `prisma generate` |
| `npx pnpm db:migrate` | `prisma migrate dev` |
| `npx pnpm db:seed` | Seed roles, sample users, story templates |

## Documentation

- [Architecture overview](docs/architecture/overview.md)
- [Domain model](docs/architecture/domain-model.md)
- [API contracts (planned)](docs/architecture/api-contracts.md)
- [Render pipeline](docs/architecture/render-pipeline.md)
- [ADRs](docs/adr/)

## License

Proprietary — adjust for your organization.
