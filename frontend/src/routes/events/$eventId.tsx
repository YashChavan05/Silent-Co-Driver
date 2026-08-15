import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import { getEvent, session as demoSession, severityColor } from "@/lib/demo-data";
import { useEvent } from "@/lib/api-hooks";
import { Panel, SeverityBadge, MetricCard, EmptyState } from "@/components/app/primitives";
import { AiAnalysisPanel } from "@/components/app/ai-analysis";
import { DriverStateGauge } from "@/components/app/driver-state-gauge";
import { Waveform, useAudioPlayback } from "@/components/app/radio-event-item";
import { TrackMap } from "@/components/app/track-map";
import type { RadioEvent } from "@/lib/demo-data";

export const Route = createFileRoute("/events/$eventId")({
  head: ({ params }) => ({
    meta: [
      { title: "Event Analysis — Silent Co-Driver" },
      { name: "description", content: `AI engineering analysis for event ${params.eventId}.` },
    ],
  }),
  component: EventDetailPage,
});

function EventDetailPage() {
  const { eventId } = Route.useParams();

  // Try demo data first, then fall back to API
  const demoEvent = getEvent(eventId);
  const { data: apiEvent, isLoading, isError } = useEvent(demoEvent ? "" : eventId);

  const event: RadioEvent | undefined = demoEvent ?? apiEvent;

  if (!demoEvent && isLoading) {
    return (
      <div className="flex items-center justify-center py-20 gap-3 text-muted-foreground font-mono text-xs uppercase">
        <Loader2 className="size-4 animate-spin" /> Loading event…
      </div>
    );
  }

  if (!event || isError) {
    return (
      <div className="panel p-8 text-center">
        <h1 className="font-mono text-lg uppercase">Event not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This event ID does not exist in demo data or the backend.
        </p>
        <Link to="/events" className="mt-4 inline-block label-xs hover:text-primary">
          ← Back to events
        </Link>
      </div>
    );
  }

  return <EventDetail event={event} />;
}

function EventDetail({ event }: { event: RadioEvent }) {
  const { progress, playing, toggle } = useAudioPlayback(event);

  return (
    <>
      <Link to="/events" className="mb-4 inline-flex items-center gap-1.5 label-xs hover:text-primary">
        <ArrowLeft className="size-3" /> All events
      </Link>

      <div className="panel mb-4 p-5" style={{ borderLeft: `3px solid ${severityColor[event.severity]}` }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-mono text-2xl tracking-[0.06em] uppercase">{event.issue}</h1>
            <p className="mt-1 font-mono text-xs uppercase text-muted-foreground">
              {event.location} · Lap {event.lap} · {event.time}
            </p>
          </div>
          <SeverityBadge severity={event.severity} />
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Panel
            title="Driver Radio Transcript"
            action={
              <button type="button" onClick={toggle} className="label-xs hover:text-primary">
                {playing ? "⏸ Pause" : event.audioUrl ? "▶ Play Recording" : "▶ Simulate"}
              </button>
            }
          >
            <Waveform data={event.waveform} progress={progress} color={severityColor[event.severity]} />
            <p className="mt-3 text-sm">&ldquo;{event.transcript}&rdquo;</p>
          </Panel>

          <AiAnalysisPanel event={event} />

          <Panel title="Lap / Sector Performance">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <MetricCard label="Lap Delta" value={`+${event.lapDelta.toFixed(1)}s`} accent />
              {demoSession.sectors.map((s) => (
                <MetricCard
                  key={s.name}
                  label={s.name}
                  value={s.time}
                  hint={`${s.delta > 0 ? "+" : ""}${s.delta.toFixed(3)}s`}
                />
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Driver State">
            <DriverStateGauge value={event.vocalState} baseline={event.baseline} />
            <dl className="mt-4 space-y-2">
              {(
                [
                  ["State", event.driverState],
                  ["Baseline", String(event.baseline)],
                  ["Deviation", `+${event.vocalState - event.baseline}`],
                  ["Component", event.component],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-border pb-1.5">
                  <dt className="label-xs">{k}</dt>
                  <dd className="font-mono text-xs">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel title="Location on Circuit">
            <TrackMap compact selectedId={event.id} />
          </Panel>

          <Panel title="Continue Investigation" bodyClassName="flex flex-col gap-2">
            {(
              [
                { to: "/track", label: "Track Intelligence" },
                { to: "/performance", label: "Performance" },
                { to: "/radio", label: "Radio Intelligence" },
                { to: "/driver", label: "Driver Intelligence" },
              ] as const
            ).map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="border border-border px-3 py-2 font-mono text-[0.65rem] tracking-[0.1em] uppercase transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {l.label} →
              </Link>
            ))}
          </Panel>
        </div>
      </div>
    </>
  );
}
