"use client";

import { useActionState, useEffect, useState } from "react";
import { ImageUp } from "lucide-react";
import { saveFloorPlan } from "@/app/actions/floorplans";
import { initialActionState } from "@/app/actions/shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";

export function FloorPlanDialog({ floor }: { floor: { id: string; name: string; planImageUrl: string | null; planWidth: number; planHeight: number } }) {
  const [open, setOpen] = useState(false); const [state, action] = useActionState(saveFloorPlan, initialActionState);
  useEffect(() => { if (!state.success) return; const timer = window.setTimeout(() => setOpen(false), 0); return () => window.clearTimeout(timer); }, [state.success]);
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="outline" size="xs"><ImageUp /> Floor plan</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>{floor.name} floor plan</DialogTitle><DialogDescription>Upload a PNG, JPEG, or WebP, or reference an existing image URL. Uploaded images are stored locally for this MVP.</DialogDescription></DialogHeader><form action={action} className="space-y-4"><input type="hidden" name="floorId" value={floor.id} /><div className="space-y-1.5"><Label>Upload image</Label><Input name="planFile" type="file" accept="image/png,image/jpeg,image/webp" /></div><div className="space-y-1.5"><Label>Or image URL/path</Label><Input name="planImageUrl" defaultValue={floor.planImageUrl ?? ""} placeholder="/floorplans/office.svg" /></div><div className="grid grid-cols-2 gap-4"><div className="space-y-1.5"><Label>Canvas width</Label><Input name="planWidth" type="number" min="100" defaultValue={floor.planWidth} /></div><div className="space-y-1.5"><Label>Canvas height</Label><Input name="planHeight" type="number" min="100" defaultValue={floor.planHeight} /></div></div>{!state.success && state.message && <p role="alert" className="text-sm text-destructive">{state.message}</p>}<DialogFooter><SubmitButton>Save floor plan</SubmitButton></DialogFooter></form></DialogContent></Dialog>;
}
