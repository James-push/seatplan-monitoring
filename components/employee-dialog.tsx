"use client";

import { useActionState, useEffect, useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { saveEmployee } from "@/app/actions/employees";
import { initialActionState } from "@/app/actions/shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";

export type EmployeeItem = { id: string; fullName: string; email: string; department: string; team: string | null; status: "ACTIVE" | "INACTIVE"; homeOfficeId: string | null };
export type OfficeOption = { id: string; name: string };
const selectClass = "h-8 w-full rounded-2xl border border-transparent bg-input/50 px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30";

export function EmployeeDialog({ employee, offices }: { employee?: EmployeeItem; offices: OfficeOption[] }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(saveEmployee, initialActionState);
  useEffect(() => { if (!state.success) return; const timer = window.setTimeout(() => setOpen(false), 0); return () => window.clearTimeout(timer); }, [state.success]);
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild>{employee ? <Button variant="ghost" size="icon-sm" aria-label={`Edit ${employee.fullName}`}><Pencil /></Button> : <Button><Plus /> Add employee</Button>}</DialogTrigger>
    <DialogContent><DialogHeader><DialogTitle>{employee ? "Edit employee" : "Add employee"}</DialogTitle><DialogDescription>Active employees can book one seat per date and shift.</DialogDescription></DialogHeader>
      <form action={action} className="space-y-4"><input type="hidden" name="id" value={employee?.id ?? ""} /><div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2"><Label htmlFor={`name-${employee?.id ?? "new"}`}>Full name</Label><Input id={`name-${employee?.id ?? "new"}`} name="fullName" defaultValue={employee?.fullName} required /></div>
        <div className="space-y-1.5 sm:col-span-2"><Label htmlFor={`email-${employee?.id ?? "new"}`}>Email</Label><Input id={`email-${employee?.id ?? "new"}`} name="email" type="email" defaultValue={employee?.email} required /></div>
        <div className="space-y-1.5"><Label>Department</Label><Input name="department" defaultValue={employee?.department} required /></div><div className="space-y-1.5"><Label>Team</Label><Input name="team" defaultValue={employee?.team ?? ""} /></div>
        <div className="space-y-1.5"><Label>Home office</Label><select name="homeOfficeId" defaultValue={employee?.homeOfficeId ?? ""} className={selectClass}><option value="">No home office</option>{offices.map((office) => <option key={office.id} value={office.id}>{office.name}</option>)}</select></div>
        <div className="space-y-1.5"><Label>Status</Label><select name="status" defaultValue={employee?.status ?? "ACTIVE"} className={selectClass}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></div>
      </div>{!state.success && state.message && <p role="alert" className="text-sm text-destructive">{state.message}</p>}<DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button><SubmitButton>{employee ? "Save changes" : "Create employee"}</SubmitButton></DialogFooter></form>
    </DialogContent>
  </Dialog>;
}
