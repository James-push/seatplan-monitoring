import { Building2, Layers3, MapPinned } from "lucide-react";
import { FloorPlanDialog } from "@/components/floor-plan-dialog";
import { OfficeDialog } from "@/components/resource-dialogs";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";

export default async function OfficesPage() {
  const offices = await prisma.office.findMany({ orderBy: { name: "asc" }, include: { floors: { orderBy: { sortOrder: "asc" }, include: { areas: true, _count: { select: { seats: true } } } } } });
  return <><PageHeader eyebrow="Locations" title="Offices" description="Configure a separate scalable floor plan for each office floor." action={<OfficeDialog />} /><div className="grid gap-4 lg:grid-cols-2">{offices.map((office) => <Card key={office.id} className="shadow-sm"><CardContent className="p-5"><div className="flex items-start justify-between"><div className="flex gap-3"><span className="flex size-10 items-center justify-center rounded-2xl bg-muted"><Building2 className="size-4" /></span><div><h2 className="font-semibold">{office.name}</h2><p className="mt-1 text-xs text-muted-foreground">{office.code} · {office.address || "No address"}</p></div></div><OfficeDialog office={{ id: office.id, code: office.code, name: office.name, address: office.address }} /></div><div className="mt-5 space-y-3">{office.floors.map((floor) => <div key={floor.id} className="rounded-2xl border bg-muted/25 p-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="flex items-center gap-2 text-sm font-medium"><Layers3 className="size-3.5" />{floor.name} · Level {floor.level}</p><div className="flex items-center gap-2"><span className="text-xs text-muted-foreground">{floor._count.seats} seats</span><FloorPlanDialog floor={{ id: floor.id, name: floor.name, planImageUrl: floor.planImageUrl, planWidth: floor.planWidth, planHeight: floor.planHeight }} /></div></div><div className="mt-2 flex flex-wrap gap-2">{floor.areas.map((area) => <span key={area.id} className="inline-flex items-center gap-1 rounded-xl bg-background px-2 py-1 text-xs text-muted-foreground"><MapPinned className="size-3" />{area.name}</span>)}</div></div>)}</div></CardContent></Card>)}</div></>;
}
