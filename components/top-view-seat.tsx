import { cn } from "@/lib/utils";

export function TopViewSeat({ className, label }: { className?: string; label?: string }) {
  return <svg viewBox="0 0 64 72" role="img" aria-label={label ?? "Seat"} className={cn("h-full w-full", className)}>
    <rect x="12" y="5" width="40" height="13" rx="5" fill="currentColor" opacity=".9" />
    <rect x="13" y="21" width="38" height="36" rx="9" fill="currentColor" opacity=".72" />
    <rect x="4" y="24" width="8" height="29" rx="4" fill="currentColor" opacity=".9" />
    <rect x="52" y="24" width="8" height="29" rx="4" fill="currentColor" opacity=".9" />
    <path d="M20 57v9M44 57v9" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
  </svg>;
}
