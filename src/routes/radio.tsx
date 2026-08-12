import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { radioEvents, session } from "@/lib/demo-data";
import { Panel, PageHeader, SeverityBadge } from "@/components/app/primitives";
import { RadioEventItem } from "@/components/app/radio-event-item";
import { DriverStateGauge } from "@/components/app/driver-state-gauge";

export const Route = createFileRoute("/radio")({
  head: () => ({
    meta: [
      { title: "Radio Intelligence — Silent Co-Driver" },
      { name: "description", content: "Team radio timeline with transcripts, vocal state and detected issues." },
      { property: "og:title", content: "Radio Intelligence — Silent Co-Driver" },
      { property: "og:description", content: "Every radio call, transcribed and correlated." },
    ],
  }),
  component: RadioPage,
});

function RadioPage() {
  const [selectedId, setSelectedId] = useState(radioEvents[0]!.id);
  const selected = radioEvents.find((e) => e.id === selectedId)!;

  return (
    <>
      <PageHeader title="Radio Intelligence" subtitle={`${session.race} · ${session.circuit} · ${radioEvents.length} radio messages`} />

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Radio Timeline" className="xl:col-span-2" bodyClassName="p-0">
          <div className="divide-y divide-border">
            {radioEvents.map((e) => (
              <RadioEventItem
                key={e.id}
                event={e}
                selected={e.id === selectedId}
                onSelect={() => setSelectedId(e.id)}
              />
            ))}
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Selected Message">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-muted-foreground">
                {selected.time} · LAP {selected.lap}
              </span>
              <SeverityBadge severity={selected.severity} />
            </div>
            <p className="mt-3 text-sm">&ldquo;{selected.transcript}&rdquo;</p>
            <dl className="mt-4 space-y-2">
              {[
                ["Issue", selected.issue],
                ["Component", selected.component],
                ["Location", selected.location],
                ["Driver State", selected.driverState],
                ["Lap Delta", `+${selected.lapDelta.toFixed(1)}s`],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between border-b border-border pb-1.5">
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
              Open full analysis →
            </Link>
          </Panel>

          <Panel title="Vocal State">
            <DriverStateGauge value={selected.vocalState} baseline={selected.baseline} />
          </Panel>
        </div>
      </div>
    </>
  );
}
