import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { severityColor, type RadioEvent } from "@/lib/demo-data";
import { SeverityBadge } from "./primitives";

export function Waveform({
  data,
  progress,
  color,
}: {
  data: number[];
  progress: number;
  color: string;
}) {
  return (
    <div className="flex h-10 items-center gap-[2px]" aria-hidden>
      {data.map((v, i) => {
        const played = i / data.length <= progress;
        return (
          <span
            key={i}
            className="flex-1 rounded-full"
            style={{
              height: `${Math.max(10, v)}%`,
              backgroundColor: played ? color : "var(--border)",
            }}
          />
        );
      })}
    </div>
  );
}

export function useDemoPlayback(duration: number) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    const start = performance.now() - progress * duration * 1000;
    const tick = (t: number) => {
      const p = (t - start) / (duration * 1000);
      if (p >= 1) {
        setProgress(0);
        setPlaying(false);
        return;
      }
      setProgress(p);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, duration]);

  return { playing, progress, toggle: () => setPlaying((p) => !p) };
}

export function RadioEventItem({
  event,
  selected,
  onSelect,
}: {
  event: RadioEvent;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const { playing, progress, toggle } = useDemoPlayback(event.duration);
  const color = severityColor[event.severity];

  return (
    <article
      onClick={onSelect}
      className={cn(
        "cursor-pointer border-l-2 bg-panel px-4 py-3 transition-colors hover:bg-accent/50",
        selected ? "bg-accent/60" : "",
      )}
      style={{ borderLeftColor: color }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={playing ? "Pause radio" : "Play radio"}
            onClick={(e) => {
              e.stopPropagation();
              toggle();
            }}
            className="flex size-8 items-center justify-center rounded-xs border border-border text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          </button>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">{event.time}</span>
          <span className="font-mono text-xs text-muted-foreground">LAP {event.lap}</span>
        </div>
        <SeverityBadge severity={event.severity} />
      </div>

      <div className="mt-2.5">
        <Waveform data={event.waveform} progress={progress} color={color} />
      </div>

      <p className="mt-2 text-sm text-foreground">&ldquo;{event.transcript}&rdquo;</p>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-4">
        {[
          ["Issue", event.issue],
          ["Component", event.component],
          ["Location", event.location],
          ["Driver State", event.driverState],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="label-xs">{k}</dt>
            <dd className="font-mono text-xs">{v}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
