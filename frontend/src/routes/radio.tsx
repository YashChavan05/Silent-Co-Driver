import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { radioEvents as demoEvents, session as demoSession, severityColor } from "@/lib/demo-data";
import { useDemoMode } from "@/lib/demo-context";
import { useEvents, useSession } from "@/lib/api-hooks";
import { Panel, PageHeader, SeverityBadge, EmptyState } from "@/components/app/primitives";
import { RadioEventItem, Waveform, useAudioPlayback } from "@/components/app/radio-event-item";
import { DriverStateGauge } from "@/components/app/driver-state-gauge";
import type { RadioEvent } from "@/lib/demo-data";
import { Loader2 } from "lucide-react";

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

function SelectedDetail({ selected }: { selected: RadioEvent }) {
  const { progress, playing, toggle } = useAudioPlayback(selected);
  const color = severityColor[selected.severity];

  return (
    <>
      <Panel
        title="Selected Message"
        action={
          <button type="button" onClick={toggle} className="label-xs hover:text-primary">
            {playing ? "Pause" : "Play"}
          </button>
        }
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs text-muted-foreground">
            {selected.time} · LAP {selected.lap}
          </span>
          <SeverityBadge severity={selected.severity} />
        </div>
        <div className="mt-3">
          <Waveform data={selected.waveform} progress={progress} color={color} />
        </div>
        <p className="mt-3 text-sm">&ldquo;{selected.transcript}&rdquo;</p>
        <dl className="mt-4 space-y-2">
          {(
            [
              ["Issue", selected.issue],
              ["Component", selected.component],
              ["Location", selected.location],
              ["Driver State", selected.driverState],
              ["Lap Delta", `+${selected.lapDelta.toFixed(1)}s`],
            ] as const
          ).map(([k, v]) => (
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
    </>
  );
}

function RadioPage() {
  const { demoMode } = useDemoMode();
  const { data: apiEvents, isLoading } = useEvents();
  const { data: apiSession } = useSession();

  const events = demoMode ? demoEvents : (apiEvents ?? []);
  const sessionData = demoMode ? demoSession : apiSession;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = events.find((e) => e.id === (selectedId ?? events[0]?.id));

  if (!demoMode && isLoading) {
    return (
      <>
        <PageHeader title="Radio Intelligence" subtitle="Team radio timeline — transcripts, vocal state and issue detection" />
        <div className="flex items-center justify-center py-20 gap-3 text-muted-foreground font-mono text-xs uppercase">
          <Loader2 className="size-4 animate-spin" /> Loading from backend…
        </div>
      </>
    );
  }

  if (events.length === 0) {
    return (
      <>
        <PageHeader title="Radio Intelligence" subtitle="Team radio timeline — transcripts, vocal state and issue detection" />
        <EmptyState message={demoMode ? "No radio events in demo data." : "No events yet. Upload audio on the Live Analysis page."} />
      </>
    );
  }

  const subtitle = sessionData
    ? `${sessionData.race} · ${sessionData.circuit} · ${events.length} radio messages`
    : `${events.length} radio messages`;

  return (
    <>
      <PageHeader title="Radio Intelligence" subtitle={subtitle} />
      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Radio Timeline" className="xl:col-span-2" bodyClassName="p-0">
          <div className="divide-y divide-border">
            {events.map((e) => (
              <RadioEventItem
                key={e.id}
                event={e}
                selected={e.id === (selectedId ?? events[0]?.id)}
                onSelect={() => setSelectedId(e.id)}
              />
            ))}
          </div>
        </Panel>
        <div className="space-y-4">
          {selected && <SelectedDetail selected={selected} />}
        </div>
      </div>
    </>
  );
}
