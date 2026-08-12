import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  AudioLines,
  Gauge,
  LayoutDashboard,
  Map,
  Menu,
  Settings,
  TriangleAlert,
  User,
  X,
} from "lucide-react";
import { session } from "@/lib/demo-data";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/overview", label: "Overview", icon: LayoutDashboard },
  { to: "/live", label: "Live Analysis", icon: Activity },
  { to: "/radio", label: "Radio Intelligence", icon: AudioLines },
  { to: "/events", label: "Critical Events", icon: TriangleAlert },
  { to: "/performance", label: "Performance", icon: Gauge },
  { to: "/track", label: "Track Intelligence", icon: Map },
  { to: "/driver", label: "Driver Intelligence", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <div className="flex items-center gap-2 border-b border-border px-4 py-4">
        <span className="block h-5 w-1 bg-primary" />
        <span className="font-mono text-xs leading-tight tracking-[0.16em] uppercase">
          Silent
          <br />
          Co-Driver
        </span>
      </div>
      <nav className="flex-1 overflow-y-auto p-2">
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            activeProps={{ className: "bg-accent text-foreground border-l-primary" }}
            className="flex items-center gap-2.5 border-l-2 border-l-transparent px-3 py-2 font-mono text-[0.7rem] tracking-[0.08em] uppercase text-muted-foreground transition-colors hover:text-foreground"
          >
            <Icon className="size-4 shrink-0" />
            <span className="truncate">{label}</span>
          </Link>
        ))}
      </nav>
      <div className="border-t border-border px-4 py-3">
        <div className="label-xs">Frontend</div>
        <div className="mt-1 flex items-center gap-1.5 font-mono text-[0.62rem] uppercase text-ok">
          <span className="size-1.5 rounded-full bg-ok" /> Online
        </div>
      </div>
    </>
  );
}

function TopBar({ onMenu }: { onMenu: () => void }) {
  const items = [
    { label: "Race", value: session.race },
    { label: "Circuit", value: session.circuit },
    { label: "Lap", value: `${session.lap} / ${session.totalLaps}` },
    { label: "Pos", value: session.position },
    { label: "Tyre", value: session.tyre },
    { label: "Temp", value: `${session.temperature}°C` },
  ];
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-panel px-3 py-2">
      <button
        type="button"
        aria-label="Open navigation"
        onClick={onMenu}
        className="rounded-xs border border-border p-1.5 text-muted-foreground lg:hidden"
      >
        <Menu className="size-4" />
      </button>
      <div className="flex flex-1 items-center gap-4 overflow-x-auto whitespace-nowrap">
        {items.map((i) => (
          <div key={i.label} className="shrink-0">
            <div className="label-xs">{i.label}</div>
            <div className="font-mono text-xs tabular-nums">{i.value}</div>
          </div>
        ))}
      </div>
      <span className="flex shrink-0 items-center gap-1.5 rounded-xs border border-primary px-2 py-1 font-mono text-[0.62rem] tracking-[0.14em] uppercase text-primary">
        <span className="size-1.5 animate-pulse rounded-full bg-primary" /> Live
      </span>
      <div className="hidden sm:block">
        <ThemeToggle />
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-panel lg:flex">
        <SidebarContent />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <aside className="absolute inset-y-0 left-0 flex w-60 flex-col border-r border-border bg-panel">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setOpen(false)}
              className="absolute top-3 right-3 text-muted-foreground"
            >
              <X className="size-4" />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className={cn("flex min-w-0 flex-1 flex-col")}>
        <TopBar onMenu={() => setOpen(true)} />
        <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
