import { Filter } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { SeatplanGrid } from "@/components/seatplan-grid";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { dateOnly, todayInputValue } from "@/lib/dates";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
const fieldClass = "h-9 w-full rounded-2xl border border-transparent bg-input/50 px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30";

export default async function SeatplanPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const [offices, shifts, employees] = await Promise.all([
    prisma.office.findMany({ orderBy: { name: "asc" }, include: { floors: { orderBy: { sortOrder: "asc" }, include: { areas: { orderBy: { name: "asc" } } } } } }),
    prisma.shift.findMany({ where: { isActive: true }, orderBy: { startTime: "asc" } }),
    prisma.employee.findMany({ where: { status: "ACTIVE" }, orderBy: { fullName: "asc" }, select: { id: true, fullName: true, department: true } }),
  ]);
  const office = offices.find((item) => item.id === (typeof params.office === "string" ? params.office : "")) ?? offices[0];
  const floor = office?.floors.find((item) => item.id === (typeof params.floor === "string" ? params.floor : "")) ?? office?.floors[0];
  const areaId = typeof params.area === "string" && floor?.areas.some((area) => area.id === params.area) ? params.area : "";
  const date = typeof params.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : todayInputValue();
  const shift = shifts.find((item) => item.id === (typeof params.shift === "string" ? params.shift : "")) ?? shifts[0];
  const seats = floor && shift ? await prisma.seat.findMany({
    where: { floorId: floor.id, ...(areaId ? { areaId } : {}) },
    orderBy: [{ row: "asc" }, { column: "asc" }],
    include: { area: true, workstation: true, assignments: { where: { date: dateOnly(date), shiftId: shift.id, status: { not: "CANCELLED" } }, include: { employee: true }, take: 1 } },
  }) : [];
  const toCard = (seat: (typeof seats)[number]) => ({
    id: seat.id, seatCode: seat.seatCode, row: seat.row, column: seat.column, status: seat.status, notes: seat.notes,
    office: office?.name ?? "", floor: floor?.name ?? "", area: seat.area?.name ?? null, workstation: seat.workstation?.name ?? null,
    posX: seat.posX ?? (seat.column / 7) * 100, posY: seat.posY ?? (seat.row / 5) * 100, mapWidth: seat.mapWidth, mapHeight: seat.mapHeight, rotation: seat.rotation,
    assignment: seat.assignments[0] ? { id: seat.assignments[0].id, status: seat.assignments[0].status, employee: { fullName: seat.assignments[0].employee.fullName, department: seat.assignments[0].employee.department, email: seat.assignments[0].employee.email } } : null,
  });
  const areas = areaId ? floor?.areas.filter((area) => area.id === areaId) ?? [] : floor?.areas ?? [];
  const groups = areas.map((area) => ({ id: area.id, name: area.name, seats: seats.filter((seat) => seat.areaId === area.id).map(toCard) }));
  const noAreaSeats = seats.filter((seat) => !seat.areaId);
  if (noAreaSeats.length) groups.push({ id: "no-area", name: "Unassigned area", seats: noAreaSeats.map(toCard) });

  return <>
    <PageHeader eyebrow="Hotdesk map" title="Seatplan" description="Availability is calculated for one office, floor, date, and shift. The same seat can be booked again on another shift." />
    <form className="mb-6 grid gap-3 rounded-3xl border bg-background p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_1fr_auto] lg:items-end">
      <div className="space-y-1.5"><Label>Office</Label><select name="office" defaultValue={office?.id} className={fieldClass}>{offices.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
      <div className="space-y-1.5"><Label>Floor</Label><select name="floor" defaultValue={floor?.id} className={fieldClass}>{office?.floors.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
      <div className="space-y-1.5"><Label>Area</Label><select name="area" defaultValue={areaId} className={fieldClass}><option value="">All areas</option>{floor?.areas.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
      <div className="space-y-1.5"><Label>Date</Label><input name="date" type="date" defaultValue={date} className={fieldClass} /></div>
      <div className="space-y-1.5"><Label>Shift</Label><select name="shift" defaultValue={shift?.id} className={fieldClass}>{shifts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
      <Button type="submit"><Filter /> Apply</Button>
    </form>
    {office && floor && shift ? <SeatplanGrid groups={groups} employees={employees} date={date} shiftId={shift.id} shiftName={`${shift.name} (${shift.startTime}-${shift.endTime})`} floorId={floor.id} floorPlan={floor.planImageUrl ? { imageUrl: floor.planImageUrl, width: floor.planWidth, height: floor.planHeight } : null} /> : <p className="rounded-3xl border border-dashed p-10 text-center text-sm text-muted-foreground">Add an office floor and active shift to view the seatplan.</p>}
  </>;
}
