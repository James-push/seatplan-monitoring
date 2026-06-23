import { deactivateEmployee } from "@/app/actions/employees";
import { EmployeeDialog } from "@/components/employee-dialog";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";

export default async function EmployeesPage() {
  const [employees, offices] = await Promise.all([prisma.employee.findMany({ orderBy: [{ status: "asc" }, { fullName: "asc" }], include: { homeOffice: true, _count: { select: { assignments: true } } } }), prisma.office.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } })]);
  return <><PageHeader eyebrow="People" title="Employees" description="Manage hotdesk eligibility and each employee’s home office." action={<EmployeeDialog offices={offices} />} /><div className="overflow-hidden rounded-3xl border bg-background shadow-sm"><Table><TableHeader><TableRow><TableHead>Employee</TableHead><TableHead>Department</TableHead><TableHead>Team</TableHead><TableHead>Home office</TableHead><TableHead>Bookings</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader><TableBody>{employees.map((employee) => <TableRow key={employee.id}><TableCell><p className="font-medium">{employee.fullName}</p><p className="text-xs text-muted-foreground">{employee.email}</p></TableCell><TableCell>{employee.department}</TableCell><TableCell>{employee.team || "—"}</TableCell><TableCell>{employee.homeOffice?.name || "—"}</TableCell><TableCell>{employee._count.assignments}</TableCell><TableCell><StatusBadge status={employee.status} /></TableCell><TableCell><div className="flex justify-end gap-1"><EmployeeDialog offices={offices} employee={{ id: employee.id, fullName: employee.fullName, email: employee.email, department: employee.department, team: employee.team, status: employee.status, homeOfficeId: employee.homeOfficeId }} />{employee.status === "ACTIVE" && <form action={deactivateEmployee}><input type="hidden" name="id" value={employee.id} /><Button variant="ghost" size="xs" className="text-destructive">Deactivate</Button></form>}</div></TableCell></TableRow>)}</TableBody></Table></div></>;
}
