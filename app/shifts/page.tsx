import { Clock3 } from "lucide-react";
import { ShiftDialog } from "@/components/resource-dialogs";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";

export default async function ShiftsPage() {
  const shifts = await prisma.shift.findMany({ orderBy: { startTime: "asc" }, include: { _count: { select: { assignments: true } } } });
  return <><PageHeader eyebrow="Scheduling" title="Shifts" description="Each shift creates an independent booking window for every seat." action={<ShiftDialog />} /><div className="overflow-hidden rounded-3xl border bg-background shadow-sm"><Table><TableHeader><TableRow><TableHead>Shift</TableHead><TableHead>Start</TableHead><TableHead>End</TableHead><TableHead>Assignments</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Edit</TableHead></TableRow></TableHeader><TableBody>{shifts.map((shift) => <TableRow key={shift.id}><TableCell><p className="flex items-center gap-2 font-medium"><Clock3 className="size-4 text-muted-foreground" />{shift.name}</p></TableCell><TableCell>{shift.startTime}</TableCell><TableCell>{shift.endTime}</TableCell><TableCell>{shift._count.assignments}</TableCell><TableCell><StatusBadge status={shift.isActive ? "ACTIVE" : "INACTIVE"} /></TableCell><TableCell className="text-right"><ShiftDialog shift={{ id: shift.id, name: shift.name, startTime: shift.startTime, endTime: shift.endTime, isActive: shift.isActive }} /></TableCell></TableRow>)}</TableBody></Table></div></>;
}
