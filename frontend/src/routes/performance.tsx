import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  lapData as demoLapData,
  radioEvents as demoEvents,
  sectorComparison as demoSectors,
  severityColor,
} from "@/lib/demo-data";
import { useDemoMode } from "@/lib/demo-context";
import { useLaps, useSectors, useEvents } from "@/lib/api-hooks";
import { Panel, PageHeader, ChartTooltip, EmptyState } from "@/components/app/primitives";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/performance")({
  head: () => ({
    meta: [
      { title: "Performance — Silent Co-Driver" },
      { name: "description", content: "Lap delta, sector comparison and driver-state correlation." },
      { property: "og:title", content: "Performance — Silent Co-Driver" },
      { property: "og:description", content: "Telemetry-style performance correlation." },
    ],
  }),
  component: PerformancePage,
});

const axis = { fontSize: 10, fontFamily: "var(--font-mono)" };

function PerformancePage() {
  const navigate = useNavigate();
  const { demoMode } = useDemoMode();

  const { data: apiLaps, isLoading: loadingLaps } = useLaps();
  const { data: apiSectors, isLoading: loadingSectors } = useSectors();
  const { data: apiEvents } = useEvents();

  // Pick data source
  const lapData = demoMode ? demoLapData : (apiLaps ?? []);
  const sectorData = demoMode ? demoSectors : (apiSectors ?? []);
  const events = demoMode ? demoEvents : (apiEvents ?? []);

  if (!demoMode && (loadingLaps || loadingSectors)) {
    return (
      <>
        <PageHeader title="Performance" subtitle="Driver-state change → radio event → track location → performance degradation" />
        <div className="flex items-center justify-center py-20 gap-3 text-muted-foreground font-mono text-xs uppercase">
          <Loader2 className="size-4 animate-spin" /> Loading from backend…
        </div>
      </>
    );
  }

  if (lapData.length === 0) {
    return (
      <>
        <PageHeader title="Performance" subtitle="Driver-state change → radio event → track location → performance degradation" />
        <EmptyState message="No telemetry data yet. Upload audio on the Live Analysis page to generate events." />
      </>
    );
  }

  // Build correlation chain from most critical event
  const topEvent = events.find((e) => e.severity === "CRITICAL") ?? events[0];

  return (
    <>
      <PageHeader
        title="Performance"
        subtitle="Driver-state change → radio event → track location → performance degradation"
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Lap Delta (with event markers)" className="xl:col-span-2" bodyClassName="h-72 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={lapData} margin={{ top: 12, right: 16, bottom: 4, left: -12 }}>
              <CartesianGrid stroke="var(--grid-line)" />
              <XAxis dataKey="lap" tick={axis} stroke="var(--muted-foreground)" />
              <YAxis tick={axis} stroke="var(--muted-foreground)" />
              <Tooltip content={<ChartTooltip />} />
              <Line type="monotone" dataKey="delta" name="Delta" stroke="var(--primary)" strokeWidth={2} dot={false} />
              {events.map((e) => {
                const point = lapData.find((l) => l.lap === e.lap);
                if (!point) return null;
                return (
                  <ReferenceDot
                    key={e.id}
                    x={e.lap}
                    y={point.delta}
                    r={6}
                    fill={severityColor[e.severity]}
                    stroke="var(--background)"
                    strokeWidth={2}
                    isFront
                    onClick={() => navigate({ to: "/events/$eventId", params: { eventId: e.id } })}
                    className="cursor-pointer"
                    label={{
                      value: e.severity === "CRITICAL" ? "!" : "",
                      position: "top",
                      style: { fontSize: 9, fontFamily: "var(--font-mono)", fill: severityColor[e.severity] },
                    }}
                  />
                );
              })}
            </ComposedChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Sector Comparison" bodyClassName="h-64 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sectorData} margin={{ top: 12, right: 16, bottom: 4, left: -12 }}>
              <CartesianGrid stroke="var(--grid-line)" />
              <XAxis dataKey="sector" tick={axis} stroke="var(--muted-foreground)" />
              <YAxis tick={axis} domain={[16, 34]} stroke="var(--muted-foreground)" />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: "var(--font-mono)" }} />
              <Bar dataKey="current" name="Current" fill="var(--primary)" />
              <Bar dataKey="best" name="Best" fill="var(--muted-foreground)" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Driver State vs Baseline" bodyClassName="h-64 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lapData} margin={{ top: 12, right: 16, bottom: 4, left: -12 }}>
              <CartesianGrid stroke="var(--grid-line)" />
              <XAxis dataKey="lap" tick={axis} stroke="var(--muted-foreground)" />
              <YAxis tick={axis} domain={[0, 100]} stroke="var(--muted-foreground)" />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: "var(--font-mono)" }} />
              <Line type="monotone" dataKey="vocalState" name="Vocal state" stroke="var(--primary)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="baseline" name="Baseline" stroke="var(--muted-foreground)" strokeDasharray="4 4" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Panel>

        {topEvent && (
          <Panel title="Correlation Chain" className="xl:col-span-2">
            <div className="grid gap-3 sm:grid-cols-4">
              {(
                [
                  ["01 · Driver State", `${topEvent.vocalState} (+${topEvent.vocalState - topEvent.baseline} dev)`],
                  ["02 · Radio Event", topEvent.issue],
                  ["03 · Track Location", topEvent.location],
                  ["04 · Performance", `+${topEvent.lapDelta.toFixed(1)}s lap delta`],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="panel px-4 py-3">
                  <div className="label-xs">{k}</div>
                  <div className="mt-1.5 font-mono text-sm">{v}</div>
                </div>
              ))}
            </div>
          </Panel>
        )}
      </div>
    </>
  );
}
