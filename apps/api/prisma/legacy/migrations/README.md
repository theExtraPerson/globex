# Historical migration archive

These six SQL folders preserve the incremental history of a previously populated
database. They are not a valid migration chain for an empty database because the
first migration alters tables and enums that it does not create.

This directory is outside Prisma's active `prisma/migrations` path. Do not run
these files during deployment. Railway and every other new environment use the
complete generated baseline in `prisma/migrations` instead.
