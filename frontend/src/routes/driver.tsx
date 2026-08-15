import { createFileRoute } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { lapData as demoLapData, session as demoSession, deviation as demoDeviation } from "@/lib/demo-data";
import { useDemoMode } from "@/lib/demo-context";
import { useLaps, useSession } from "@/lib/api-hooks";
import {
  MetricCard,
  Panel,
  PageHeader,
  ChartTooltip,
  EmptyState,
} from "@/components/app/primitives";
import { DriverStateGauge } from "@/components/app/driver-state-gauge";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/driver")({
  head: () => ({
    meta: [
      { title: "Driver Intelligence — Silent Co-Driver" },
      { name: "description", content: "Driver vocal state compared with personal baseline across the stint." },
      { property: "og:title", content: "Driver Intelligence — Silent Co-Driver" },
      { property: "og:description", content: "Current driver state versus their normal baseline." },
    ],
  }),
  component: DriverPage,
});

const axis = { fontSize: 10, fontFamily: "var(--font-mono)" };

function DriverPage() {
  const { demoMode } = useDemoMode();

  const { data: apiSession, isLoading: loadingSession } = useSession();
  const { data: apiLaps, isLoading: loadingLaps } = useLaps();

  // Pick data source
  const lapData = demoMode ? demoLapData : (apiLaps ?? []);
  const currentVocalState = demoMode
    ? demoSession.currentVocalState
    : (apiSession?.currentVocalState ?? 0);
  const baseline = demoMode ? demoSession.baseline : (apiSession?.baseline ?? 28);
  const deviation = demoMode ? demoDeviation : currentVocalState - baseline;
  const driverLabel = demoMode
    ? demoSession.driver
    : (apiSession?.driver ?? "—");
  const lapCount = demoMode ? demoSession.lap : (apiSession?.lap ?? 0);

  if (!demoMode && (loadingSession || loadingLaps)) {
    return (
      <>
        <PageHeader title="Driver Intelligence" subtitle="Vocal state, baseline and performance correlation" />
        <div className="flex items-center justify-center py-20 gap-3 text-muted-foreground font-mono text-xs uppercase">
          <Loader2 className="size-4 animate-spin" /> Loading from backend…
        </div>
      </>
    );
  }

  if (lapData.length === 0) {
    return (
      <>
        <PageHeader title="Driver Intelligence" subtitle="Vocal state, baseline and performance correlation" />
        <EmptyState message="No driver data yet. Upload audio on the Live Analysis page to generate events." />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Driver Intelligence"
        subtitle={`${driverLabel} · baseline model built from ${lapCount} laps`}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard label="Current Vocal State" value={currentVocalState} accent hint="Arousal score 0–100" />
        <MetricCard label="Baseline" value={baseline} hint="Personal calm reference" />
        <MetricCard label="Deviation" value={`+${deviation}`} hint={deviation > 40 ? "Significant escalation" : deviation > 20 ? "Elevated" : "Within baseline"} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="State vs Baseline">
          <DriverStateGauge value={currentVocalState} baseline={baseline} />
        </Panel>

        <Panel title="Vocal State Trend" className="xl:col-span-2" bodyClassName="h-64 p-2">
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

        <Panel title="Speaking Activity (s per lap)" bodyClassName="h-56 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={lapData} margin={{ top: 12, right: 16, bottom: 4, left: -12 }}>
              <CartesianGrid stroke="var(--grid-line)" />
              <XAxis dataKey="lap" tick={axis} stroke="var(--muted-foreground)" />
              <YAxis tick={axis} stroke="var(--muted-foreground)" />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="speaking" name="Radio time" fill="var(--primary)" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Lap Time vs State" className="xl:col-span-2" bodyClassName="h-56 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lapData} margin={{ top: 12, right: 16, bottom: 4, left: -12 }}>
              <CartesianGrid stroke="var(--grid-line)" />
              <XAxis dataKey="lap" tick={axis} stroke="var(--muted-foreground)" />
              <YAxis yAxisId="l" tick={axis} stroke="var(--muted-foreground)" />
              <YAxis yAxisId="r" orientation="right" tick={axis} domain={[0, 100]} stroke="var(--muted-foreground)" />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: "var(--font-mono)" }} />
              <Line yAxisId="l" type="monotone" dataKey="lapTime" name="Lap time" stroke="var(--foreground)" strokeWidth={2} dot={false} />
              <Line yAxisId="r" type="monotone" dataKey="vocalState" name="Vocal state" stroke="var(--primary)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Panel>
      </div>
    </>
  );
}
