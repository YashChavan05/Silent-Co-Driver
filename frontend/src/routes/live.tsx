import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check, Loader2, RotateCcw, Upload, AlertCircle } from "lucide-react";
import { criticalEvent, pipelineStages as demoPipelineStages, severityCounts, radioEvents } from "@/lib/demo-data";
import { useDemoMode } from "@/lib/demo-context";
import { usePipelineStages } from "@/lib/api-hooks";
import { uploadAudio } from "@/lib/api";
import type { RadioEvent } from "@/lib/demo-data";
import { Panel, PageHeader, MetricCard, SeverityBadge } from "@/components/app/primitives";
import { CriticalHero } from "@/components/app/critical-hero";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/live")({
  head: () => ({
    meta: [
      { title: "Live Analysis — Silent Co-Driver" },
      { name: "description", content: "AI pipeline turning team radio into engineering intelligence." },
      { property: "og:title", content: "Live Analysis — Silent Co-Driver" },
      { property: "og:description", content: "Radio ingestion to multimodal fusion, step by step." },
    ],
  }),
  component: LiveAnalysis,
});

// ── Demo mode pipeline (animated) ─────────────────────────────────────────────

function DemoPipeline() {
  const [stage, setStage] = useState(0);
  const [done, setDone] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [runKey, setRunKey] = useState(0);

  useEffect(() => {
    setStage(0);
    setDone(false);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setStage(i);
      if (i >= demoPipelineStages.length) {
        clearInterval(id);
        setTimeout(() => setDone(true), 500);
      }
    }, 700);
    return () => clearInterval(id);
  }, [runKey]);

  return (
    <>
      <PageHeader
        title="Live Analysis"
        subtitle="Demo pipeline simulation — upload a real clip to run actual AI analysis."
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
            {demoPipelineStages.map((s, i) => {
              const state = i < stage ? "done" : i === stage ? "active" : "pending";
              return (
                <li key={s.key} className={cn("flex items-center gap-3 px-4 py-3 transition-colors", state === "active" && "bg-accent/40")}>
                  <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-xs border font-mono text-[0.6rem] transition-colors",
                    state === "done" ? "border-ok text-ok" : state === "active" ? "border-primary text-primary" : "border-border text-muted-foreground")}>
                    {state === "done" ? <Check className="size-3" /> : state === "active" ? <Loader2 className="size-3 animate-spin" /> : String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-xs tracking-[0.1em] uppercase">{s.label}</div>
                    <div className="truncate text-xs text-muted-foreground">{s.detail}</div>
                  </div>
                  <span className={cn("label-xs shrink-0", state === "done" ? "text-ok" : state === "active" ? "text-primary" : "")}>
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
              <span className="text-xs text-muted-foreground">Demo only — not processed</span>
              <input type="file" accept="audio/*" className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFileName(f.name); setRunKey((k) => k + 1); } }} />
            </label>
            <p className="mt-3 font-mono text-xs text-muted-foreground">SOURCE: {fileName ?? "DEMO SESSION · RACE 01"}</p>
          </Panel>
          <Panel title="Result">
            {!done ? (
              <div className="flex items-center gap-2 py-6 font-mono text-xs uppercase text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> Analysing radio…
              </div>
            ) : (
              <div className="space-y-3">
                <div className="font-mono text-sm tracking-[0.16em] uppercase text-ok">✓ Analysis Complete</div>
                <div className="grid grid-cols-2 gap-2">
                  <MetricCard label="Events" value={String(radioEvents.length).padStart(2, "0")} />
                  <MetricCard label="Critical" value={String(severityCounts.CRITICAL).padStart(2, "0")} accent />
                  <MetricCard label="High" value={String(severityCounts.HIGH).padStart(2, "0")} />
                  <MetricCard label="Medium" value={String(severityCounts.MEDIUM).padStart(2, "0")} />
                </div>
                <Link to="/events" className="block label-xs hover:text-primary">View all events →</Link>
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

// ── Live mode pipeline (real AI) ──────────────────────────────────────────────

type UploadState = "idle" | "uploading" | "done" | "error";

function LivePipeline() {
  const navigate = useNavigate();
  const { data: stages } = usePipelineStages();
  const pStages = stages ?? demoPipelineStages;

  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [activeStage, setActiveStage] = useState(-1);
  const [result, setResult] = useState<RadioEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const runAnalysis = async (file: File) => {
    setUploadState("uploading");
    setActiveStage(0);
    setResult(null);
    setError(null);

    // Animate stages while the API call runs in background
    let stageIdx = 0;
    const stageInterval = setInterval(() => {
      stageIdx = Math.min(stageIdx + 1, pStages.length - 1);
      setActiveStage(stageIdx);
    }, 900);

    try {
      const event = await uploadAudio(file, 1);
      clearInterval(stageInterval);
      setActiveStage(pStages.length); // all done
      await new Promise((r) => setTimeout(r, 400));
      setResult(event);
      setUploadState("done");
    } catch (err) {
      clearInterval(stageInterval);
      setError(err instanceof Error ? err.message : "Upload failed");
      setUploadState("error");
      setActiveStage(-1);
    }
  };

  return (
    <>
      <PageHeader
        title="Live Analysis"
        subtitle="Upload driver radio audio → Groq Whisper + Llama 3 → real engineering intelligence"
      />
      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          title="Analysis Pipeline"
          className="xl:col-span-2"
          bodyClassName="p-0"
          action={
            uploadState !== "uploading" && (
              <button type="button" onClick={() => { setUploadState("idle"); setResult(null); setError(null); setActiveStage(-1); fileRef.current && (fileRef.current.value = ""); }}
                className="flex items-center gap-1.5 label-xs hover:text-primary">
                <RotateCcw className="size-3" /> Reset
              </button>
            )
          }
        >
          <ol className="divide-y divide-border">
            {pStages.map((s, i) => {
              const state = uploadState === "idle" ? "pending"
                : i < activeStage ? "done"
                : i === activeStage ? "active"
                : "pending";
              return (
                <li key={s.key} className={cn("flex items-center gap-3 px-4 py-3 transition-colors", state === "active" && "bg-accent/40")}>
                  <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-xs border font-mono text-[0.6rem] transition-colors",
                    state === "done" ? "border-ok text-ok" : state === "active" ? "border-primary text-primary" : "border-border text-muted-foreground")}>
                    {state === "done" ? <Check className="size-3" /> : state === "active" ? <Loader2 className="size-3 animate-spin" /> : String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-xs tracking-[0.1em] uppercase">{s.label}</div>
                    <div className="truncate text-xs text-muted-foreground">{s.detail}</div>
                  </div>
                  <span className={cn("label-xs shrink-0", state === "done" ? "text-ok" : state === "active" ? "text-primary" : "")}>
                    {state === "done" ? "OK" : state === "active" ? "RUN" : "IDLE"}
                  </span>
                </li>
              );
            })}
          </ol>
        </Panel>

        <div className="space-y-4">
          <Panel title="Radio Source">
            <label className={cn(
              "flex cursor-pointer flex-col items-center gap-2 border border-dashed px-4 py-8 text-center transition-colors",
              uploadState === "uploading" ? "cursor-not-allowed border-border opacity-50" : "border-border hover:border-primary",
            )}>
              <Upload className="size-5 text-muted-foreground" />
              <span className="font-mono text-xs uppercase">
                {uploadState === "uploading" ? "Analysing…" : "Upload radio clip"}
              </span>
              <span className="text-xs text-muted-foreground">
                mp3 · wav · m4a · under 25MB
              </span>
              <input
                ref={fileRef}
                type="file"
                accept="audio/*"
                className="hidden"
                disabled={uploadState === "uploading"}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) { setFileName(f.name); runAnalysis(f); }
                }}
              />
            </label>
            <p className="mt-3 font-mono text-xs text-muted-foreground">
              {fileName ? `FILE: ${fileName}` : "No file selected"}
            </p>
          </Panel>

          <Panel title="Result">
            {uploadState === "idle" && (
              <div className="py-6 text-center font-mono text-xs uppercase text-muted-foreground">
                Upload a clip to start
              </div>
            )}
            {uploadState === "uploading" && (
              <div className="flex items-center gap-2 py-6 font-mono text-xs uppercase text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> Running AI pipeline…
              </div>
            )}
            {uploadState === "error" && (
              <div className="space-y-2 py-4">
                <div className="flex items-center gap-2 font-mono text-xs uppercase text-destructive">
                  <AlertCircle className="size-4" /> Analysis failed
                </div>
                <p className="text-xs text-muted-foreground">{error}</p>
              </div>
            )}
            {uploadState === "done" && result && (
              <div className="space-y-3">
                <div className="font-mono text-sm tracking-[0.16em] uppercase text-ok">✓ Analysis Complete</div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="label-xs">Issue</span>
                    <span className="font-mono text-xs">{result.issue}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="label-xs">Severity</span>
                    <SeverityBadge severity={result.severity} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="label-xs">Vocal State</span>
                    <span className="font-mono text-xs">{result.vocalState} / 100</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="label-xs">Lap Delta</span>
                    <span className="font-mono text-xs text-primary">+{result.lapDelta.toFixed(1)}s</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ to: "/events/$eventId", params: { eventId: result.id } })}
                  className="mt-2 w-full border border-border px-3 py-2 font-mono text-[0.65rem] tracking-[0.1em] uppercase transition-colors hover:border-primary hover:text-primary"
                >
                  Open full analysis →
                </button>
                <Link to="/events" className="block label-xs hover:text-primary">View all events →</Link>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}

// ── Route component ────────────────────────────────────────────────────────────

function LiveAnalysis() {
  const { demoMode } = useDemoMode();
  return demoMode ? <DemoPipeline /> : <LivePipeline />;
}
