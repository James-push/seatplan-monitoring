import { PageHeader } from "@/components/page-header";
import { SeatDialog } from "@/components/seat-dialog";
import { StatusBadge } from "@/components/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";

export default async function SeatsPage() {
  const [seats, floors] = await Promise.all([prisma.seat.findMany({ orderBy: [{ floor: { office: { name: "asc" } } }, { row: "asc" }, { column: "asc" }], include: { floor: { include: { office: true } }, area: true, workstation: true } }), prisma.floor.findMany({ orderBy: [{ office: { name: "asc" } }, { sortOrder: "asc" }], include: { office: true, areas: { orderBy: { name: "asc" } } } })]);
  const floorOptions = floors.map((floor) => ({ id: floor.id, name: floor.name, officeName: floor.office.name, areas: floor.areas.map(({ id, name }) => ({ id, name })) }));
  return <><PageHeader eyebrow="Physical inventory" title="Seats" description="Physical status describes usability only; bookings determine occupancy." action={<SeatDialog floors={floorOptions} />} /><div className="overflow-hidden rounded-3xl border bg-background shadow-sm"><Table><TableHeader><TableRow><TableHead>Seat</TableHead><TableHead>Office / Floor</TableHead><TableHead>Area</TableHead><TableHead>Position</TableHead><TableHead>PC</TableHead><TableHead>Physical status</TableHead><TableHead className="text-right">Edit</TableHead></TableRow></TableHeader><TableBody>{seats.map((seat) => <TableRow key={seat.id}><TableCell className="font-medium">{seat.seatCode}</TableCell><TableCell>{seat.floor.office.name}<p className="text-xs text-muted-foreground">{seat.floor.name}</p></TableCell><TableCell>{seat.area?.name || "—"}</TableCell><TableCell>R{seat.row} · C{seat.column}</TableCell><TableCell>{seat.workstation?.name || "—"}</TableCell><TableCell><StatusBadge status={seat.status} /></TableCell><TableCell className="text-right"><SeatDialog floors={floorOptions} seat={{ id: seat.id, seatCode: seat.seatCode, floorId: seat.floorId, areaId: seat.areaId, row: seat.row, column: seat.column, status: seat.status, notes: seat.notes }} /></TableCell></TableRow>)}</TableBody></Table></div></>;
}
