import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { severityColor, type RadioEvent } from "@/lib/demo-data";
import { SeverityBadge } from "./primitives";

// ── Waveform visualiser ───────────────────────────────────────────────────────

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
            className="flex-1 rounded-full transition-colors"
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

// ── Simulated playback hook (demo / no audio URL) ─────────────────────────────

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

// ── Real audio playback hook (Cloudinary URL) ─────────────────────────────────

function useRealPlayback(audioUrl: string, waveformLength: number) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);

  // Create audio element once
  useEffect(() => {
    const audio = new Audio(audioUrl);
    audio.preload = "metadata";
    audio.crossOrigin = "anonymous";

    audio.addEventListener("ended", () => {
      setPlaying(false);
      setProgress(0);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    });

    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.src = "";
    };
  }, [audioUrl]);

  // Animate waveform progress using requestAnimationFrame
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      const tick = () => {
        if (!audio.duration || audio.paused) return;
        setProgress(audio.currentTime / audio.duration);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    }

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().catch(console.error);
      setPlaying(true);
    }
  };

  return { playing, progress, toggle };
}

// ── Unified playback hook — picks real or simulated ───────────────────────────

export function useAudioPlayback(event: RadioEvent) {
  const hasReal = !!event.audioUrl;

  // Always call both hooks — React rules require consistent hook order.
  // We just use whichever result matches hasReal.
  const demo = useDemoPlayback(event.duration);
  const real = useRealPlayback(event.audioUrl ?? "", event.waveform.length);

  return hasReal ? real : demo;
}

// ── RadioEventItem card ───────────────────────────────────────────────────────

export function RadioEventItem({
  event,
  selected,
  onSelect,
}: {
  event: RadioEvent;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const { playing, progress, toggle } = useAudioPlayback(event);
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
            title={event.audioUrl ? "Play recording" : "Simulated playback"}
            onClick={(e) => {
              e.stopPropagation();
              toggle();
            }}
            className="flex size-8 items-center justify-center rounded-xs border border-border text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          </button>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {event.time}
          </span>
          <span className="font-mono text-xs text-muted-foreground">LAP {event.lap}</span>
          {event.audioUrl && (
            <span className="font-mono text-[0.55rem] uppercase text-ok">● live</span>
          )}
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
