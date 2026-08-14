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
import { lapData, session, deviation } from "@/lib/demo-data";
import { useDemoMode } from "@/lib/demo-context";
import {
  MetricCard,
  Panel,
  PageHeader,
  ChartTooltip,
  EmptyState,
} from "@/components/app/primitives";
import { DriverStateGauge } from "@/components/app/driver-state-gauge";

export const Route = createFileRoute("/driver")({
  head: () => ({
    meta: [
      { title: "Driver Intelligence — Silent Co-Driver" },
      {
        name: "description",
        content: "Driver vocal state compared with personal baseline across the stint.",
      },
      { property: "og:title", content: "Driver Intelligence — Silent Co-Driver" },
      {
        property: "og:description",
        content: "Current driver state versus their normal baseline.",
      },
    ],
  }),
  component: DriverPage,
});

const axis = { fontSize: 10, fontFamily: "var(--font-mono)" };

function DriverPage() {
  const { demoMode } = useDemoMode();

  if (!demoMode) {
    return (
      <>
        <PageHeader
          title="Driver Intelligence"
          subtitle="Vocal state, baseline and performance correlation"
        />
        <EmptyState message="Demo mode is off. Enable it in Settings to view driver data." />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Driver Intelligence"
        subtitle={`${session.driver} · baseline model built from ${session.lap} laps`}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="Current Vocal State"
          value={session.currentVocalState}
          accent
          hint="High arousal"
        />
        <MetricCard label="Baseline" value={session.baseline} hint="Personal calm reference" />
        <MetricCard label="Deviation" value={`+${deviation}`} hint="Significant escalation" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="State vs Baseline">
          <DriverStateGauge value={session.currentVocalState} baseline={session.baseline} />
        </Panel>

        <Panel title="Vocal State Trend" className="xl:col-span-2" bodyClassName="h-64 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lapData} margin={{ top: 12, right: 16, bottom: 4, left: -12 }}>
              <CartesianGrid stroke="var(--grid-line)" />
              <XAxis dataKey="lap" tick={axis} stroke="var(--muted-foreground)" />
              <YAxis tick={axis} domain={[0, 100]} stroke="var(--muted-foreground)" />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: "var(--font-mono)" }} />
              <Line
                type="monotone"
                dataKey="vocalState"
                name="Vocal state"
                stroke="var(--primary)"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="baseline"
                name="Baseline"
                stroke="var(--muted-foreground)"
                strokeDasharray="4 4"
                dot={false}
              />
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
              <YAxis
                yAxisId="r"
                orientation="right"
                tick={axis}
                domain={[0, 100]}
                stroke="var(--muted-foreground)"
              />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: "var(--font-mono)" }} />
              <Line
                yAxisId="l"
                type="monotone"
                dataKey="lapTime"
                name="Lap time"
                stroke="var(--foreground)"
                strokeWidth={2}
                dot={false}
              />
              <Line
                yAxisId="r"
                type="monotone"
                dataKey="vocalState"
                name="Vocal state"
                stroke="var(--primary)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </Panel>
      </div>
    </>
  );
}
