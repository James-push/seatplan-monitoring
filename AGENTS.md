# Seatplan Monitoring App Instructions

## Project goal

Build an internal Seatplan Monitoring system for office seat assignment and monitoring.

## Tech stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Radix UI components
- Rhea style
- Prisma
- PostgreSQL

## UI style

Use a clean admin-dashboard layout. Keep components compact, professional, and easy to scan.

Main pages:
- Dashboard
- Seatplan
- Employees
- Seats

## Data rules

- One employee can only have one active seat assignment.
- One seat can only have one active employee assignment.
- Never delete assignment history.
- Remove active assignment by setting `removedAt`.
- `removedAt: null` means active assignment.

## Seat statuses

- VACANT
- OCCUPIED
- RESERVED
- UNAVAILABLE

## Employee statuses

- ACTIVE
- INACTIVE

## Development rules

- Use server actions or route handlers where appropriate.
- Use Prisma transactions for seat assignment logic.
- Keep components reusable.
- Prefer readable code over clever code.
- Validate required fields.
- Show clear error messages.