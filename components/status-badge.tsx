import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  AVAILABLE: "border-emerald-200 bg-emerald-50 text-emerald-700",
  BOOKED: "border-blue-200 bg-blue-50 text-blue-700",
  MAINTENANCE: "border-amber-200 bg-amber-50 text-amber-700",
  SCHEDULED: "border-violet-200 bg-violet-50 text-violet-700",
  COMPLETED: "border-zinc-200 bg-zinc-100 text-zinc-600",
  CANCELLED: "border-rose-200 bg-rose-50 text-rose-700",
  ACTIVE: "border-emerald-200 bg-emerald-50 text-emerald-700",
  INACTIVE: "border-zinc-200 bg-zinc-100 text-zinc-600",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return <Badge variant="outline" className={cn("font-medium", styles[status], className)}>{status.toLowerCase().replace(/^./, (c) => c.toUpperCase())}</Badge>;
}
