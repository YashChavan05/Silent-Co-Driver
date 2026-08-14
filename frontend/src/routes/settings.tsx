import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { radioEvents, session } from "@/lib/demo-data";
import { useDemoMode } from "@/lib/demo-context";
import { Panel, PageHeader } from "@/components/app/primitives";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Silent Co-Driver" },
      {
        name: "description",
        content: "Appearance, demo mode and system status for the Silent Co-Driver frontend.",
      },
      { property: "og:title", content: "Settings — Silent Co-Driver" },
      { property: "og:description", content: "Theme, demo session and connection status." },
    ],
  }),
  component: SettingsPage,
});

function StatusRow({ label, value, state }: { label: string; value: string; state: "on" | "off" }) {
  return (
    <div className="flex items-center justify-between border-b border-border py-2.5 last:border-0">
      <span className="label-xs">{label}</span>
      <span
        className="flex items-center gap-2 font-mono text-xs uppercase"
        style={{ color: state === "on" ? "var(--ok)" : "var(--muted-foreground)" }}
      >
        <span
          className="size-2 rounded-full"
          style={{
            backgroundColor: state === "on" ? "var(--ok)" : "transparent",
            border: state === "on" ? "none" : "1px solid var(--muted-foreground)",
          }}
        />
        {value}
      </span>
    </div>
  );
}

function SettingsPage() {
  const { demoMode, setDemoMode, resetDemo } = useDemoMode();

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Frontend-only build. No backend, no API keys, no external services."
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Appearance">
          <p className="mb-3 text-sm text-muted-foreground">
            Choose Light, Dark or follow your system. The selection is stored locally and persists
            across reloads.
          </p>
          <ThemeToggle withLabels />
        </Panel>

        <Panel title="System Status">
          <StatusRow label="Frontend" value="Online" state="on" />
          <StatusRow
            label="Demo Data"
            value={demoMode ? "Available" : "Disabled"}
            state={demoMode ? "on" : "off"}
          />
          <StatusRow label="Backend" value="Not connected" state="off" />
        </Panel>

        <Panel title="Demo Session">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <div className="font-mono text-xs uppercase">Demo Mode</div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Show all screens with the local demo dataset. Turn off to see empty states.
              </p>
            </div>
            <Switch
              checked={demoMode}
              onCheckedChange={(v) => {
                setDemoMode(v);
                toast(
                  v
                    ? "Demo mode enabled — demo data visible across all pages"
                    : "Demo mode disabled — pages will show empty states",
                );
              }}
            />
          </div>
          <dl className="mt-3 space-y-2">
            {[
              ["Race", session.race],
              ["Circuit", session.circuit],
              ["Driver", session.driver],
              ["Radio events", String(radioEvents.length)],
              ["Laps completed", String(session.lap)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <dt className="label-xs">{k}</dt>
                <dd className="font-mono text-xs">{v}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            onClick={() => {
              resetDemo();
              toast.success("Demo session reset — RACE 01 · Monaco Circuit");
            }}
            className="mt-4 w-full border border-border px-3 py-2 font-mono text-[0.65rem] tracking-[0.12em] uppercase transition-colors hover:border-primary hover:text-primary"
          >
            Reset Demo Session
          </button>
        </Panel>

        <Panel title="About">
          <p className="text-sm text-muted-foreground">
            Silent Co-Driver is a race-engineering intelligence interface. This build is a frontend
            prototype: all radio, telemetry and analysis output comes from a local demo dataset and
            is ready to be wired to a real backend. No data ever leaves the browser.
          </p>
          <div className="mt-4 space-y-1.5">
            {[
              ["Version", "0.1.0-demo"],
              ["Runtime", "React 19 · TanStack Router"],
              ["Charts", "Recharts 2"],
              ["Styling", "Tailwind CSS v4"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <span className="label-xs">{k}</span>
                <span className="font-mono text-xs text-muted-foreground">{v}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
