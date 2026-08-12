import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { radioEvents, session } from "@/lib/demo-data";
import { Panel, PageHeader, SeverityBadge } from "@/components/app/primitives";
import { TrackMap } from "@/components/app/track-map";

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
  const [selectedId, setSelectedId] = useState(radioEvents[0]!.id);
  const selected = radioEvents.find((e) => e.id === selectedId)!;

  return (
    <>
      <PageHeader title="Track Intelligence" subtitle={`${session.circuit} · driver #${session.driverNumber} currently at Turn 7`} />

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Circuit Map" className="xl:col-span-2">
          <TrackMap selectedId={selectedId} onSelect={(e) => setSelectedId(e.id)} />
        </Panel>

        <div className="space-y-4">
          <Panel title="Selected Marker">
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm uppercase">{selected.location}</span>
              <SeverityBadge severity={selected.severity} />
            </div>
            <p className="mt-3 text-sm">&ldquo;{selected.transcript}&rdquo;</p>
            <dl className="mt-4 space-y-2">
              {[
                ["Issue", selected.issue],
                ["Lap", String(selected.lap)],
                ["Driver State", selected.driverState],
                ["Impact", `+${selected.lapDelta.toFixed(1)}s`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-border pb-1.5">
                  <dt className="label-xs">{k}</dt>
                  <dd className="font-mono text-xs">{v}</dd>
                </div>
              ))}
            </dl>
            <Link to="/events/$eventId" params={{ eventId: selected.id }} className="mt-4 inline-block label-xs hover:text-primary">
              Open event detail →
            </Link>
          </Panel>

          <Panel title="Markers" bodyClassName="p-0">
            <ul className="divide-y divide-border">
              {radioEvents.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(e.id)}
                    className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left transition-colors hover:bg-accent/50"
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
