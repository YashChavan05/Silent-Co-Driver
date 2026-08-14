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
import { lapData, radioEvents, sectorComparison, severityColor } from "@/lib/demo-data";
import { useDemoMode } from "@/lib/demo-context";
import { Panel, PageHeader, ChartTooltip, EmptyState } from "@/components/app/primitives";

export const Route = createFileRoute("/performance")({
  head: () => ({
    meta: [
      { title: "Performance — Silent Co-Driver" },
      {
        name: "description",
        content: "Lap delta, sector comparison and driver-state correlation across the stint.",
      },
      { property: "og:title", content: "Performance — Silent Co-Driver" },
      {
        property: "og:description",
        content: "Telemetry-style performance correlation.",
      },
    ],
  }),
  component: PerformancePage,
});

const axis = { fontSize: 10, fontFamily: "var(--font-mono)" };

function PerformancePage() {
  const navigate = useNavigate();
  const { demoMode } = useDemoMode();

  if (!demoMode) {
    return (
      <>
        <PageHeader
          title="Performance"
          subtitle="Driver-state change → radio event → track location → performance degradation"
        />
        <EmptyState message="Demo mode is off. Enable it in Settings to view performance data." />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Performance"
        subtitle="Driver-state change → radio event → track location → performance degradation"
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel
          title="Lap Delta (with event markers)"
          className="xl:col-span-2"
          bodyClassName="h-72 p-2"
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={lapData} margin={{ top: 12, right: 16, bottom: 4, left: -12 }}>
              <CartesianGrid stroke="var(--grid-line)" />
              <XAxis dataKey="lap" tick={axis} stroke="var(--muted-foreground)" />
              <YAxis tick={axis} stroke="var(--muted-foreground)" />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone"
                dataKey="delta"
                name="Delta"
                stroke="var(--primary)"
                strokeWidth={2}
                dot={false}
              />
              {radioEvents.map((e) => {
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
                      style: {
                        fontSize: 9,
                        fontFamily: "var(--font-mono)",
                        fill: severityColor[e.severity],
                      },
                    }}
                  />
                );
              })}
            </ComposedChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Sector Comparison" bodyClassName="h-64 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sectorComparison} margin={{ top: 12, right: 16, bottom: 4, left: -12 }}>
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

        <Panel title="Correlation Chain" className="xl:col-span-2">
          <div className="grid gap-3 sm:grid-cols-4">
            {(
              [
                ["01 · Driver State", "82 (+54 dev)"],
                ["02 · Radio Event", "Rear grip loss"],
                ["03 · Track Location", "Turn 7 · Sector 2"],
                ["04 · Performance", "+3.8s lap delta"],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="panel px-4 py-3">
                <div className="label-xs">{k}</div>
                <div className="mt-1.5 font-mono text-sm">{v}</div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
