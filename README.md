# Seatplan Monitoring

A multi-office hotdesking and shared-PC scheduling MVP built with Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui Rhea, Prisma, and SQLite.

## Local setup

```bash
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). SQLite data is stored in the ignored local file `dev.db`; no PostgreSQL server is required.

## Booking model

- A seat’s status only describes physical usability: `ACTIVE`, `INACTIVE`, or `MAINTENANCE`.
- Occupancy is calculated from office, floor, date, and shift filters.
- A physically active seat can have one non-cancelled assignment per date and shift.
- An employee can have one non-cancelled seat per date and shift.
- The same seat can be reused by another employee on another shift.
- Cancelling changes the assignment to `CANCELLED`, preserving its record.

## Interactive floor plans

- Every floor can use its own PNG, JPEG, WebP, local image path, or hosted image URL.
- Configure the plan from **Offices → Floor plan**.
- The Seatplan displays top-view seat icons over the selected floor image.
- Click a seat to view details, book an employee, or cancel the selected date/shift assignment.
- Select **Edit layout** to drag, rotate, and resize seats, then save their percentage-based coordinates.
- Percentage coordinates keep overlays aligned as the plan scales across screen sizes.
- Uploaded floor-plan images are stored under `public/uploads/floorplans` for local MVP use.

## Seed data

- Makati HQ with 24 seats across North Wing and South Wing
- BGC Hub with 12 seats in Studio
- 18 shared workstations
- Morning Shift and Night Shift
- 8 employees
- Sample bookings for today, including the same seat used on different shifts

## Pages

- Dashboard
- Seatplan
- Offices
- Employees
- Seats
- Shifts
- Workstations

## Commands

```bash
npm run lint
npm run build
npm run db:generate
npm run db:migrate
npm run db:seed
```
