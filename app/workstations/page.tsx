import { Monitor } from "lucide-react";
import { WorkstationDialog } from "@/components/resource-dialogs";
import { PageHeader } from "@/components/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";

export default async function WorkstationsPage() {
  const [workstations, seats] = await Promise.all([prisma.workstation.findMany({ orderBy: { name: "asc" }, include: { seat: { include: { floor: { include: { office: true } } } } } }), prisma.seat.findMany({ orderBy: { seatCode: "asc" }, include: { floor: { include: { office: true } } } })]);
  const seatOptions = seats.map((seat) => ({ id: seat.id, seatCode: seat.seatCode, location: `${seat.floor.office.name} · ${seat.floor.name}` }));
  return <><PageHeader eyebrow="Shared devices" title="Workstations" description="Link shared PCs to physical seats; employees reuse the same PC across different shifts." action={<WorkstationDialog seats={seatOptions} />} /><div className="overflow-hidden rounded-3xl border bg-background shadow-sm"><Table><TableHeader><TableRow><TableHead>Workstation</TableHead><TableHead>Asset tag</TableHead><TableHead>Seat</TableHead><TableHead>Location</TableHead><TableHead>Notes</TableHead><TableHead className="text-right">Edit</TableHead></TableRow></TableHeader><TableBody>{workstations.map((pc) => <TableRow key={pc.id}><TableCell><p className="flex items-center gap-2 font-medium"><Monitor className="size-4 text-muted-foreground" />{pc.name}</p></TableCell><TableCell>{pc.assetTag || "—"}</TableCell><TableCell>{pc.seat?.seatCode || "Unassigned"}</TableCell><TableCell>{pc.seat ? `${pc.seat.floor.office.name} · ${pc.seat.floor.name}` : "—"}</TableCell><TableCell>{pc.notes || "—"}</TableCell><TableCell className="text-right"><WorkstationDialog seats={seatOptions} workstation={{ id: pc.id, name: pc.name, assetTag: pc.assetTag, seatId: pc.seatId, notes: pc.notes }} /></TableCell></TableRow>)}</TableBody></Table></div></>;
}
