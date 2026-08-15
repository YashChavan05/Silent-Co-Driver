import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { radioEvents as demoEvents, session } from "@/lib/demo-data";
import { useDemoMode } from "@/lib/demo-context";
import { useEvents } from "@/lib/api-hooks";
import { Panel, PageHeader, SeverityBadge, EmptyState } from "@/components/app/primitives";
import { TrackMap } from "@/components/app/track-map";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: "Track Intelligence — Silent Co-Driver" },
      { name: "description", content: "Circuit map with corner-by-corner event markers and driver position." },
      { property: "og:title", content: "Track Intelligence — Silent Co-Driver" },
      { property: "og:description", content: "Where on the circuit each issue happened." },
    ],
  }),
  component: TrackPage,
});

function TrackPage() {
  const { demoMode } = useDemoMode();
  const { data: apiEvents, isLoading } = useEvents();

  const events = demoMode ? demoEvents : (apiEvents ?? []);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = events.find((e) => e.id === (selectedId ?? events[0]?.id));

  if (!demoMode && isLoading) {
    return (
      <>
        <PageHeader title="Track Intelligence" subtitle={`${session.circuit} — event markers and driver position`} />
        <div className="flex items-center justify-center py-20 gap-3 text-muted-foreground font-mono text-xs uppercase">
          <Loader2 className="size-4 animate-spin" /> Loading from backend…
        </div>
      </>
    );
  }

  if (events.length === 0) {
    return (
      <>
        <PageHeader title="Track Intelligence" subtitle={`${session.circuit} — event markers and driver position`} />
        <EmptyState message={demoMode ? "No events in demo data." : "No events yet. Upload audio on the Live Analysis page."} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Track Intelligence"
        subtitle={`${session.circuit} · driver #${session.driverNumber} · ${events.length} event markers`}
      />

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Circuit Map" className="xl:col-span-2">
          <TrackMap
            events={events}
            selectedId={selectedId ?? events[0]?.id}
            onSelect={(e) => setSelectedId(e.id)}
          />
        </Panel>

        <div className="space-y-4">
          {selected && (
            <Panel title="Selected Marker">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm uppercase">{selected.location}</span>
                <SeverityBadge severity={selected.severity} />
              </div>
              <p className="mt-3 text-sm">&ldquo;{selected.transcript}&rdquo;</p>
              <dl className="mt-4 space-y-2">
                {(
                  [
                    ["Issue", selected.issue],
                    ["Lap", String(selected.lap)],
                    ["Driver State", selected.driverState],
                    ["Impact", `+${selected.lapDelta.toFixed(1)}s`],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-border pb-1.5">
                    <dt className="label-xs">{k}</dt>
                    <dd className="font-mono text-xs">{v}</dd>
                  </div>
                ))}
              </dl>
              <Link
                to="/events/$eventId"
                params={{ eventId: selected.id }}
                className="mt-4 inline-block label-xs hover:text-primary"
              >
                Open event detail →
              </Link>
            </Panel>
          )}

          <Panel title="All Markers" bodyClassName="p-0">
            <ul className="divide-y divide-border">
              {events.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(e.id)}
                    className={`flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring ${e.id === (selectedId ?? events[0]?.id) ? "bg-accent/60" : ""}`}
                  >
                    <span className="font-mono text-xs uppercase">{e.location}</span>
                    <SeverityBadge severity={e.severity} />
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
