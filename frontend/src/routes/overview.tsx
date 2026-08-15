import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  lapData as demoLapData,
  radioEvents as demoEvents,
  session as demoSession,
  severityCounts as demoSeverityCounts,
  criticalEvent as demoCriticalEvent,
  severityColor,
} from "@/lib/demo-data";
import { useDemoMode } from "@/lib/demo-context";
import { useSession, useEvents, useCriticalEvent, useLaps } from "@/lib/api-hooks";
import {
  MetricCard,
  Panel,
  PageHeader,
  SeverityBadge,
  ChartTooltip,
  EmptyState,
} from "@/components/app/primitives";
import { CriticalHero } from "@/components/app/critical-hero";
import { DriverStateGauge } from "@/components/app/driver-state-gauge";
import { TrackMap } from "@/components/app/track-map";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/overview")({
  head: () => ({
    meta: [
      { title: "Race Overview — Silent Co-Driver" },
      { name: "description", content: "Live race command center: driver state, radio events and lap performance." },
      { property: "og:title", content: "Race Overview — Silent Co-Driver" },
      { property: "og:description", content: "Live race command center for the pit wall." },
    ],
  }),
  component: Overview,
});

function Overview() {
  const navigate = useNavigate();
  const { demoMode } = useDemoMode();

  // Live API data (only fetches when demoMode is false)
  const { data: apiSession, isLoading: loadingSession } = useSession();
  const { data: apiEvents, isLoading: loadingEvents } = useEvents();
  const { data: apiCritical } = useCriticalEvent();
  const { data: apiLaps } = useLaps();

  // Pick data source
  const session = demoMode ? demoSession : apiSession
    ? {
        driver: apiSession.driver,
        position: apiSession.position,
        tyre: apiSession.tyre,
        lapTime: apiSession.lapTime,
        bestLap: apiSession.bestLap,
        currentVocalState: apiSession.currentVocalState,
        baseline: apiSession.baseline,
        circuit: apiSession.circuit,
        race: apiSession.race,
        lap: apiSession.lap,
        totalLaps: apiSession.totalLaps,
        temperature: apiSession.temperature,
        sectors: apiSession.sectors,
        driverShort: apiSession.driverShort,
        driverNumber: apiSession.driverNumber,
        tyreAge: apiSession.tyreAge,
      }
    : null;

  const events = demoMode ? demoEvents : (apiEvents ?? []);
  const critical = demoMode ? demoCriticalEvent : (apiCritical ?? null);
  const lapData = demoMode ? demoLapData : (apiLaps ?? []);

  const severityCounts = {
    CRITICAL: events.filter((e) => e.severity === "CRITICAL").length,
    HIGH: events.filter((e) => e.severity === "HIGH").length,
    MEDIUM: events.filter((e) => e.severity === "MEDIUM").length,
    LOW: events.filter((e) => e.severity === "LOW").length,
  };

  // Loading state for live mode
  if (!demoMode && (loadingSession || loadingEvents)) {
    return (
      <>
        <PageHeader title="Race Command Center" subtitle="Listen → Understand → Correlate → Detect → Explain → Act" />
        <div className="flex items-center justify-center py-20 gap-3 text-muted-foreground font-mono text-xs uppercase">
          <Loader2 className="size-4 animate-spin" /> Loading from backend…
        </div>
      </>
    );
  }

  // No data in live mode
  if (!demoMode && !session) {
    return (
      <>
        <PageHeader title="Race Command Center" subtitle="Listen → Understand → Correlate → Detect → Explain → Act" />
        <EmptyState message="No active session found. Upload audio on the Live Analysis page to create events." />
      </>
    );
  }

  if (!session) {
    return (
      <>
        <PageHeader title="Race Command Center" subtitle="Listen → Understand → Correlate → Detect → Explain → Act" />
        <EmptyState message="Demo mode is off. Enable it in Settings to view the race session." />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Race Command Center"
        subtitle="Listen → Understand → Correlate → Detect → Explain → Act"
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Driver" value={session.driver} hint={`${session.position} · ${session.tyre}`} />
        <MetricCard label="Lap Time" value={session.lapTime} hint={`Best ${session.bestLap}`} />
        <MetricCard
          label="Events Detected"
          value={events.length}
          hint={`${severityCounts.CRITICAL} critical`}
          accent={severityCounts.CRITICAL > 0}
        />
        <MetricCard label="Driver State" value={session.currentVocalState} hint={`Baseline ${session.baseline}`} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          {critical && <CriticalHero event={critical} />}

          {lapData.length > 0 && (
            <Panel title="Lap Performance" bodyClassName="h-64 p-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={lapData} margin={{ top: 8, right: 12, bottom: 4, left: -12 }}>
                  <defs>
                    <linearGradient id="ovDelta" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--grid-line)" />
                  <XAxis dataKey="lap" tick={{ fontSize: 10, fontFamily: "var(--font-mono)" }} stroke="var(--muted-foreground)" />
                  <YAxis tick={{ fontSize: 10, fontFamily: "var(--font-mono)" }} stroke="var(--muted-foreground)" domain={["dataMin - 0.4", "dataMax + 0.4"]} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="lapTime" name="Lap time" stroke="var(--primary)" fill="url(#ovDelta)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </Panel>
          )}

          <Panel
            title="Radio / Event Timeline"
            bodyClassName="p-0"
            action={<Link to="/radio" className="label-xs hover:text-primary">Open radio</Link>}
          >
            {events.length === 0 ? (
              <EmptyState message="No events yet. Upload audio on the Live Analysis page." />
            ) : (
              <ul className="divide-y divide-border">
                {events.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => navigate({ to: "/events/$eventId", params: { eventId: e.id } })}
                      className="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">{e.time}</span>
                      <span className="font-mono text-xs text-muted-foreground">L{e.lap}</span>
                      <span className="min-w-0 flex-1 truncate text-sm">{e.transcript}</span>
                      <SeverityBadge severity={e.severity} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Driver State">
            <DriverStateGauge value={session.currentVocalState} baseline={session.baseline} />
            <p className="mt-3 text-center font-mono text-xs uppercase text-muted-foreground">
              Deviation +{session.currentVocalState - session.baseline}
            </p>
          </Panel>

          <Panel title="Event Severity">
            <ul className="space-y-2">
              {(["CRITICAL", "HIGH", "MEDIUM", "LOW"] as const).map((s) => (
                <li key={s} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-mono text-xs uppercase text-muted-foreground">
                    <span className="size-2 rounded-full" style={{ backgroundColor: severityColor[s] }} />
                    {s}
                  </span>
                  <span className="font-mono text-sm tabular-nums">
                    {String(severityCounts[s]).padStart(2, "0")}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Circuit" action={<Link to="/track" className="label-xs hover:text-primary">Track</Link>}>
            <TrackMap
              compact
              events={events}
              onSelect={(e) => navigate({ to: "/events/$eventId", params: { eventId: e.id } })}
            />
          </Panel>
        </div>
      </div>
    </>
  );
}
