# Prisma migrations

`20261219000000_initial_railway_schema` is the complete baseline for an empty
PostgreSQL database. Prisma generated its SQL directly from `prisma/schema.prisma`;
it does not depend on tables, enums, or data from an earlier database.

## Railway deployment

Set `DATABASE_URL` to the Railway PostgreSQL connection string. The API container
runs `prisma migrate deploy` before starting NestJS, which creates the complete
schema and records the baseline in Prisma's migration history.

The seed is never run automatically. Run `pnpm --filter globex-api db:seed` only
when sample data is wanted. The seed uses stable keys and upserts, never deletes
existing records, and requires explicit confirmation when `NODE_ENV=production`.

## Historical migrations

The six incremental migrations from the previous database are preserved under
`prisma/legacy/migrations` for audit purposes only. They are outside Prisma's
active migration directory and must not be appended to or run on Railway.

This baseline is intended for a new, empty database. Do not run it against an
existing populated database without a separate migration reconciliation plan.
