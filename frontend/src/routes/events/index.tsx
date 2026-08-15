import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { radioEvents as demoEvents, type Severity } from "@/lib/demo-data";
import { useDemoMode } from "@/lib/demo-context";
import { useEvents } from "@/lib/api-hooks";
import { Panel, PageHeader, SeverityBadge, EmptyState } from "@/components/app/primitives";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/events/")({
  head: () => ({
    meta: [
      { title: "Critical Events — Silent Co-Driver" },
      { name: "description", content: "Filterable table of detected race events with severity and performance impact." },
      { property: "og:title", content: "Critical Events — Silent Co-Driver" },
      { property: "og:description", content: "Every detected issue, ranked by severity." },
    ],
  }),
  component: EventsPage,
});

const FILTERS = ["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"] as const;

function EventsPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");
  const navigate = useNavigate();
  const { demoMode } = useDemoMode();
  const { data: apiEvents, isLoading } = useEvents();

  const allEvents = demoMode ? demoEvents : (apiEvents ?? []);

  if (!demoMode && isLoading) {
    return (
      <>
        <PageHeader title="Critical Events" subtitle="Detected issues correlated with driver state and lap performance." />
        <div className="flex items-center justify-center py-20 gap-3 text-muted-foreground font-mono text-xs uppercase">
          <Loader2 className="size-4 animate-spin" /> Loading from backend…
        </div>
      </>
    );
  }

  const rows = allEvents.filter((e) => filter === "ALL" || e.severity === (filter as Severity));

  return (
    <>
      <PageHeader title="Critical Events" subtitle="Detected issues correlated with driver state and lap performance." />

      <div className="mb-4 flex flex-wrap gap-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-xs border px-3 py-1.5 font-mono text-[0.62rem] tracking-[0.12em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
              filter === f
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <Panel bodyClassName="p-0">
        {allEvents.length === 0 ? (
          <EmptyState message={demoMode ? "No events in demo data." : "No events yet. Upload audio on the Live Analysis page."} />
        ) : rows.length === 0 ? (
          <EmptyState message="No events match this severity filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead>
                <tr className="border-b border-border">
                  {["Time", "Lap", "Location", "Issue", "Driver State", "Severity", "Perf. Impact"].map((h) => (
                    <th key={h} className="label-xs px-4 py-2.5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((e) => (
                  <tr
                    key={e.id}
                    onClick={() => navigate({ to: "/events/$eventId", params: { eventId: e.id } })}
                    className="cursor-pointer border-b border-border transition-colors last:border-0 hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring"
                    tabIndex={0}
                    onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") navigate({ to: "/events/$eventId", params: { eventId: e.id } }); }}
                    role="button"
                  >
                    <td className="px-4 py-3 font-mono text-xs tabular-nums">{e.time}</td>
                    <td className="px-4 py-3 font-mono text-xs">{e.lap}</td>
                    <td className="px-4 py-3 font-mono text-xs">{e.location}</td>
                    <td className="px-4 py-3 text-sm">{e.issue}</td>
                    <td className="px-4 py-3 font-mono text-xs">{e.driverState}</td>
                    <td className="px-4 py-3"><SeverityBadge severity={e.severity} /></td>
                    <td className="px-4 py-3 font-mono text-xs text-primary">+{e.lapDelta.toFixed(1)}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
