# WorkProof

> A private, structured record of your work impact — so you are ready for
> performance reviews, promotions, raises, resumes, and career conversations.

WorkProof helps knowledge workers capture work wins continuously and turn them
into structured career evidence: brag docs, performance-review drafts, promotion
packets, resume bullets, and more.

**Status:** MVP in active development.

## Tech stack

- **Next.js 16** (App Router, Server Actions) + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** (base-nova)
- **React Hook Form** + **Zod**
- **Drizzle ORM** + **PostgreSQL** (Neon-compatible, via `postgres`)
- **BetterAuth** (email/password)

## Getting started

```bash
pnpm install
cp .env.example .env        # then fill in DATABASE_URL + BETTER_AUTH_SECRET
pnpm db:push                # create tables in your database
pnpm db:seed                # optional: load demo data
pnpm dev
```

Open http://localhost:3000.

### Environment variables

| Variable              | Required    | Notes                                                    |
| --------------------- | ----------- | -------------------------------------------------------- |
| `DATABASE_URL`        | yes         | Postgres / Neon connection string.                       |
| `BETTER_AUTH_SECRET`  | yes         | Long random secret for session signing.                  |
| `BETTER_AUTH_URL`     | yes         | App base URL (e.g. `http://localhost:3000`).             |
| `NEXT_PUBLIC_APP_URL` | recommended | Client auth base URL (e.g. `http://localhost:3000`).     |
| `ANTHROPIC_API_KEY`   | no          | Enables AI brag-doc generation; falls back to templates. |
| `ANTHROPIC_MODEL`     | no          | Overrides the default Claude model (`claude-sonnet-4-6`). |

## Scripts

| Script             | Description                           |
| ------------------ | ------------------------------------- |
| `pnpm dev`         | Start the dev server.                 |
| `pnpm build`       | Production build.                     |
| `pnpm typecheck`   | `tsc --noEmit`.                       |
| `pnpm lint`        | ESLint.                               |
| `pnpm db:generate` | Generate SQL migrations from schema.  |
| `pnpm db:push`     | Push schema directly to the database. |
| `pnpm db:migrate`  | Run generated migrations.             |
| `pnpm db:studio`   | Open Drizzle Studio.                  |
| `pnpm db:seed`     | Seed demo data.                       |

## Documentation

Project docs live in [`docs/`](docs/README.md). Start with
[`docs/AGENT_START_HERE.md`](docs/AGENT_START_HERE.md) — current source of truth,
what to read first, and how to verify each system. Architecture and design-system
guides are in [`docs/features/`](docs/features).

## Future work

Integrations (Slack, Jira, GitHub, Google Calendar, Notion), team workspaces,
billing, and notifications are intentionally **not** in the MVP. The data model
and AI layer are structured so they can be added later without a rewrite.
