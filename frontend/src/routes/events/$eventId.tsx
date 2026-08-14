import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { getEvent, session, severityColor } from "@/lib/demo-data";
import { Panel, SeverityBadge, MetricCard } from "@/components/app/primitives";
import { AiAnalysisPanel } from "@/components/app/ai-analysis";
import { DriverStateGauge } from "@/components/app/driver-state-gauge";
import { Waveform, useDemoPlayback } from "@/components/app/radio-event-item";
import { TrackMap } from "@/components/app/track-map";

export const Route = createFileRoute("/events/$eventId")({
  loader: ({ params }) => {
    const event = getEvent(params.eventId);
    if (!event) throw notFound();
    return { event };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Event not found — Silent Co-Driver" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const t = `${loaderData.event.issue} — Event Analysis`;
    return {
      meta: [
        { title: `${t} | Silent Co-Driver` },
        {
          name: "description",
          content: `${loaderData.event.issue} at ${loaderData.event.location}, lap ${loaderData.event.lap}.`,
        },
        { property: "og:title", content: t },
        {
          property: "og:description",
          content: `AI engineering analysis for ${loaderData.event.issue}.`,
        },
      ],
    };
  },
  notFoundComponent: EventNotFound,
  component: EventDetail,
});

function EventNotFound() {
  return (
    <div className="panel p-8 text-center">
      <h1 className="font-mono text-lg uppercase">Event not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        This event is not part of the demo session.
      </p>
      <Link to="/events" className="mt-4 inline-block label-xs hover:text-primary">
        ← Back to events
      </Link>
    </div>
  );
}

function EventDetail() {
  const { event } = Route.useLoaderData();
  const { progress, playing, toggle } = useDemoPlayback(event.duration);

  return (
    <>
      <Link
        to="/events"
        className="mb-4 inline-flex items-center gap-1.5 label-xs hover:text-primary"
      >
        <ArrowLeft className="size-3" /> All events
      </Link>

      {/* Header */}
      <div
        className="panel mb-4 p-5"
        style={{ borderLeft: `3px solid ${severityColor[event.severity]}` }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-mono text-2xl tracking-[0.06em] uppercase">{event.issue}</h1>
            <p className="mt-1 font-mono text-xs uppercase text-muted-foreground">
              {event.location} · Lap {event.lap} · {event.time} · {session.circuit}
            </p>
          </div>
          <SeverityBadge severity={event.severity} />
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {/* Left column: radio + AI + performance */}
        <div className="space-y-4 xl:col-span-2">
          <Panel
            title="Driver Radio Transcript"
            action={
              <button type="button" onClick={toggle} className="label-xs hover:text-primary">
                {playing ? "⏸ Pause" : "▶ Play"}
              </button>
            }
          >
            <Waveform
              data={event.waveform}
              progress={progress}
              color={severityColor[event.severity]}
            />
            <p className="mt-3 text-sm">&ldquo;{event.transcript}&rdquo;</p>
          </Panel>

          <AiAnalysisPanel event={event} />

          <Panel title="Lap / Sector Performance">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <MetricCard label="Lap Delta" value={`+${event.lapDelta.toFixed(1)}s`} accent />
              {session.sectors.map((s) => (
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

        {/* Right column: driver state + location + navigation */}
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
