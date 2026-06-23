"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Armchair, Building2, Clock3, LayoutDashboard, Map, Monitor, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/seatplan", label: "Seatplan", icon: Map },
  { href: "/offices", label: "Offices", icon: Building2 },
  { href: "/employees", label: "Employees", icon: Users },
  { href: "/seats", label: "Seats", icon: Armchair },
  { href: "/shifts", label: "Shifts", icon: Clock3 },
  { href: "/workstations", label: "Workstations", icon: Monitor },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen bg-muted/35">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r bg-background p-4 lg:block">
        <div className="flex h-12 items-center gap-3 px-2">
          <span className="flex size-9 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><Building2 className="size-4" /></span>
          <div><p className="text-sm font-semibold">Seatplan</p><p className="text-xs text-muted-foreground">Workplace monitoring</p></div>
        </div>
        <nav className="mt-7 space-y-1" aria-label="Main navigation">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return <Link key={href} href={href} className={cn("flex h-9 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", active && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground")}><Icon className="size-4" />{label}</Link>;
          })}
        </nav>
        <div className="absolute inset-x-4 bottom-4 rounded-2xl border bg-muted/50 p-3"><p className="text-xs font-medium">Office operations</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Live seat status and assignment history.</p></div>
      </aside>
      <header className="sticky top-0 z-20 border-b bg-background/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mb-3 flex items-center gap-2 font-semibold"><Building2 className="size-4" /> Seatplan</div>
        <nav className="flex gap-1 overflow-x-auto" aria-label="Main navigation">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return <Link key={href} href={href} className={cn("flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground", active && "bg-primary text-primary-foreground")}><Icon className="size-3.5" />{label}</Link>;
          })}
        </nav>
      </header>
      <main className="lg:pl-60"><div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</div></main>
    </div>
  );
}
