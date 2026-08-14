import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Loader2, RotateCcw, Upload } from "lucide-react";
import { criticalEvent, pipelineStages, severityCounts, radioEvents } from "@/lib/demo-data";
import { useDemoMode } from "@/lib/demo-context";
import { Panel, PageHeader, MetricCard, EmptyState } from "@/components/app/primitives";
import { CriticalHero } from "@/components/app/critical-hero";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/live")({
  head: () => ({
    meta: [
      { title: "Live Analysis — Silent Co-Driver" },
      {
        name: "description",
        content: "Simulated AI pipeline turning team radio into engineering intelligence.",
      },
      { property: "og:title", content: "Live Analysis — Silent Co-Driver" },
      {
        property: "og:description",
        content: "Radio ingestion to multimodal fusion, step by step.",
      },
    ],
  }),
  component: LiveAnalysis,
});

function LiveAnalysis() {
  const [stage, setStage] = useState(0);
  const [done, setDone] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [runKey, setRunKey] = useState(0);
  const { demoMode } = useDemoMode();

  useEffect(() => {
    setStage(0);
    setDone(false);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setStage(i);
      if (i >= pipelineStages.length) {
        clearInterval(id);
        setTimeout(() => setDone(true), 500);
      }
    }, 700);
    return () => clearInterval(id);
  }, [runKey]);

  if (!demoMode) {
    return (
      <>
        <PageHeader title="Live Analysis" subtitle="Frontend simulation of the analysis pipeline" />
        <EmptyState message="Demo mode is off. Enable it in Settings to run the analysis pipeline." />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Live Analysis"
        subtitle="Frontend simulation of the analysis pipeline using the local demo session."
      />

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          title="Analysis Pipeline"
          className="xl:col-span-2"
          bodyClassName="p-0"
          action={
            <button
              type="button"
              onClick={() => setRunKey((k) => k + 1)}
              className="flex items-center gap-1.5 label-xs hover:text-primary"
            >
              <RotateCcw className="size-3" /> Re-run
            </button>
          }
        >
          <ol className="divide-y divide-border">
            {pipelineStages.map((s, i) => {
              const state = i < stage ? "done" : i === stage ? "active" : "pending";
              return (
                <li
                  key={s.key}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 transition-colors",
                    state === "active" && "bg-accent/40",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-xs border font-mono text-[0.6rem] transition-colors",
                      state === "done"
                        ? "border-ok text-ok"
                        : state === "active"
                          ? "border-primary text-primary"
                          : "border-border text-muted-foreground",
                    )}
                  >
                    {state === "done" ? (
                      <Check className="size-3" />
                    ) : state === "active" ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      String(i + 1).padStart(2, "0")
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-xs tracking-[0.1em] uppercase">{s.label}</div>
                    <div className="truncate text-xs text-muted-foreground">{s.detail}</div>
                  </div>
                  <span
                    className={cn(
                      "label-xs shrink-0",
                      state === "done" ? "text-ok" : state === "active" ? "text-primary" : "",
                    )}
                  >
                    {state === "done" ? "OK" : state === "active" ? "RUN" : "IDLE"}
                  </span>
                </li>
              );
            })}
          </ol>
        </Panel>

        <div className="space-y-4">
          <Panel title="Radio Source">
            <label className="flex cursor-pointer flex-col items-center gap-2 border border-dashed border-border px-4 py-8 text-center transition-colors hover:border-primary">
              <Upload className="size-5 text-muted-foreground" />
              <span className="font-mono text-xs uppercase">Upload radio clip</span>
              <span className="text-xs text-muted-foreground">
                Demo only — files are not processed or uploaded
              </span>
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setFileName(f.name);
                    setRunKey((k) => k + 1);
                  }
                }}
              />
            </label>
            <p className="mt-3 font-mono text-xs text-muted-foreground">
              SOURCE: {fileName ?? "DEMO SESSION · RACE 01"}
            </p>
          </Panel>

          <Panel title="Result">
            {!done ? (
              <div className="flex items-center gap-2 py-6 font-mono text-xs uppercase text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> Analysing radio…
              </div>
            ) : (
              <div className="space-y-3">
                <div className="font-mono text-sm tracking-[0.16em] uppercase text-ok">
                  ✓ Analysis Complete
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <MetricCard label="Events" value={String(radioEvents.length).padStart(2, "0")} />
                  <MetricCard
                    label="Critical"
                    value={String(severityCounts.CRITICAL).padStart(2, "0")}
                    accent
                  />
                  <MetricCard label="High" value={String(severityCounts.HIGH).padStart(2, "0")} />
                  <MetricCard
                    label="Medium"
                    value={String(severityCounts.MEDIUM).padStart(2, "0")}
                  />
                </div>
                <Link to="/events" className="block label-xs hover:text-primary">
                  View all events →
                </Link>
              </div>
            )}
          </Panel>
        </div>
      </div>

      {done && (
        <div className="mt-4">
          <p className="mb-2 label-xs">Critical event detected:</p>
          <CriticalHero event={criticalEvent} />
        </div>
      )}
    </>
  );
}
