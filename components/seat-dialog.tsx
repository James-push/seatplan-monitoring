"use client";

import { useActionState, useEffect, useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { saveSeat } from "@/app/actions/seats";
import { initialActionState } from "@/app/actions/shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";

export type FloorItem = { id: string; name: string; officeName: string; areas: { id: string; name: string }[] };
export type SeatItem = { id: string; seatCode: string; floorId: string; areaId: string | null; row: number; column: number; status: "ACTIVE" | "INACTIVE" | "MAINTENANCE"; notes: string | null };
const selectClass = "h-8 w-full rounded-2xl border border-transparent bg-input/50 px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30";

export function SeatDialog({ floors, seat }: { floors: FloorItem[]; seat?: SeatItem }) {
  const [open, setOpen] = useState(false); const [state, action] = useActionState(saveSeat, initialActionState);
  useEffect(() => { if (!state.success) return; const timer = window.setTimeout(() => setOpen(false), 0); return () => window.clearTimeout(timer); }, [state.success]);
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild>{seat ? <Button variant="ghost" size="icon-sm" aria-label={`Edit ${seat.seatCode}`}><Pencil /></Button> : <Button disabled={!floors.length}><Plus /> Add seat</Button>}</DialogTrigger><DialogContent>
    <DialogHeader><DialogTitle>{seat ? "Edit seat" : "Add seat"}</DialogTitle><DialogDescription>Physical status is independent from shift-based occupancy.</DialogDescription></DialogHeader>
    <form action={action} className="space-y-4"><input type="hidden" name="id" value={seat?.id ?? ""} /><div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-1.5"><Label>Seat code</Label><Input name="seatCode" defaultValue={seat?.seatCode} required /></div><div className="space-y-1.5"><Label>Floor</Label><select name="floorId" defaultValue={seat?.floorId ?? floors[0]?.id} className={selectClass}>{floors.map((floor) => <option key={floor.id} value={floor.id}>{floor.officeName} · {floor.name}</option>)}</select></div>
      <div className="space-y-1.5"><Label>Area</Label><select name="areaId" defaultValue={seat?.areaId ?? ""} className={selectClass}><option value="">No area</option>{floors.flatMap((floor) => floor.areas.map((area) => <option key={area.id} value={area.id}>{floor.officeName} · {floor.name} · {area.name}</option>))}</select></div><div className="space-y-1.5"><Label>Physical status</Label><select name="status" defaultValue={seat?.status ?? "ACTIVE"} className={selectClass}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="MAINTENANCE">Maintenance</option></select></div>
      <div className="space-y-1.5"><Label>Row</Label><Input name="row" type="number" min="1" defaultValue={seat?.row ?? 1} required /></div><div className="space-y-1.5"><Label>Column</Label><Input name="column" type="number" min="1" defaultValue={seat?.column ?? 1} required /></div>
      <div className="space-y-1.5 sm:col-span-2"><Label>Notes</Label><textarea name="notes" defaultValue={seat?.notes ?? ""} rows={3} className={`${selectClass} h-auto py-2`} /></div>
    </div>{!state.success && state.message && <p role="alert" className="text-sm text-destructive">{state.message}</p>}<DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button><SubmitButton>{seat ? "Save changes" : "Create seat"}</SubmitButton></DialogFooter></form>
  </DialogContent></Dialog>;
}
