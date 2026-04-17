import * as React from "react";
import { HardHat, Bell, Search, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-sunken">
      <TopBar />
      <div className="flex">
        <SideNav />
        <main className="flex-1 px-8 pb-24 pt-6">{children}</main>
      </div>
    </div>
  );
}

function TopBar() {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-6 border-b border-stroke-neutral bg-surface-default px-6">
      <div className="flex items-center gap-2">
        <div className="grid h-8 w-8 place-items-center rounded-md bg-base-brand text-content-inv-primary">
          <HardHat className="h-5 w-5" />
        </div>
        <span className="text-label-l text-content-primary">Powerplay</span>
      </div>
      <button className="flex h-9 items-center gap-2 rounded-md border border-stroke-neutral px-3 text-label-m text-content-primary hover:bg-surface-sunken">
        <span>Prestige Southern Star · Tower B</span>
        <ChevronDown className="h-4 w-4 text-content-secondary" />
      </button>
      <div className="relative ml-auto w-80">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-tertiary" />
        <input
          placeholder="Search labour, project, trade…"
          className="h-9 w-full rounded-md border border-stroke-neutral bg-surface-default pl-9 pr-3 text-body-m text-content-primary placeholder:text-content-tertiary focus:border-base-brand focus:outline-none focus:shadow-focus"
        />
      </div>
      <button className="relative grid h-9 w-9 place-items-center rounded-md hover:bg-surface-sunken">
        <Bell className="h-5 w-5 text-content-secondary" />
        <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-base-critical" />
      </button>
      <div className="grid h-9 w-9 place-items-center rounded-full bg-surface-brand text-label-m text-content-brand">
        RA
      </div>
    </header>
  );
}

function SideNav() {
  const items = [
    { label: "Overview" },
    { label: "Projects" },
    { label: "Attendance", active: true },
    { label: "Payroll" },
    { label: "Materials" },
    { label: "Reports" },
  ];
  return (
    <aside className="sticky top-14 hidden h-[calc(100vh-56px)] w-56 shrink-0 border-r border-stroke-neutral bg-surface-default px-3 py-4 md:block">
      <nav className="flex flex-col gap-1">
        {items.map((i) => (
          <a
            key={i.label}
            href="#"
            className={cn(
              "flex h-9 items-center rounded-md px-3 text-label-m",
              i.active
                ? "bg-surface-brand text-content-brand"
                : "text-content-secondary hover:bg-surface-sunken",
            )}
          >
            {i.label}
          </a>
        ))}
      </nav>
    </aside>
  );
}
