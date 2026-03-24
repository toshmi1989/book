# ADR-0001: Monorepo and default stack

## Status

Accepted

## Context

We need fast iteration for web, admin, API, and workers while sharing types and UI, with a path to scale.

## Decision

Use **pnpm workspaces + Turborepo**, with **Next.js** (web/admin), **NestJS + Fastify** (API), **BullMQ** (worker), **PostgreSQL + Prisma**, **Redis**, **S3-compatible storage**.

## Consequences

- Shared packages (`types`, `sdk`, `ui`, `config`) reduce drift.
- Provider adapters stay swappable; mocks enable local e2e without vendor keys.
- Operational complexity is manageable for a small team; services can be split later along module boundaries.
