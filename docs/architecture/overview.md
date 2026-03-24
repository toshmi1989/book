# Architecture overview

## Summary

Storyhero is a **template-driven** personalized children’s book platform. Customers pick a published story template, upload a child photo, tune appearance metadata, select a generated hero preview, review a book preview, pay, then an asynchronous pipeline produces final assets, assembles print-ready PDFs, and submits to a print provider. The admin surface manages templates, scene masters, orders, pipeline health, integrations, and compliance-oriented audit logs.

## System context

```mermaid
flowchart LR
  subgraph clients
    Web[Public Next.js]
    Admin[Admin Next.js]
  end
  API[NestJS API]
  Worker[BullMQ Worker]
  PG[(PostgreSQL)]
  R[(Redis)]
  S3[(S3 / MinIO)]

  Web --> API
  Admin --> API
  API --> PG
  API --> R
  Worker --> PG
  Worker --> R
  Worker --> S3
  API --> S3
```

## Architectural style

- **Modular monolith** (NestJS) with **clear bounded contexts** and **ports/adapters** for all external providers.
- **Next.js** apps are **presentation + API client** layers; orchestration and rules stay server-side.
- **BullMQ** implements long-running, retriable, idempotent stages with persisted job state and admin visibility.

## Key technical choices

| Area | Choice |
|------|--------|
| Monorepo | pnpm workspaces + Turborepo |
| API | NestJS + Fastify + OpenAPI |
| Validation | Zod (DTO parsing); class-validator optional for Nest pipes where aligned |
| DB | PostgreSQL + Prisma |
| Cache / queues | Redis |
| Object storage | S3-compatible abstraction; MinIO locally |
| Web | Next.js App Router, Tailwind, shadcn/ui (to be added), TanStack Query |

## Non-goals (MVP)

- Fully dynamic story generation without templates.
- Biometric face matching for the child hero.

## Evolution

Bounded contexts are packaged to allow future extraction (e.g. render service, print adapter service) without rewriting domain rules.
