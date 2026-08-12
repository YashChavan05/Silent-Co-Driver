import { Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight } from "lucide-react";
import type { RadioEvent } from "@/lib/demo-data";

export function CriticalHero({ event }: { event: RadioEvent }) {
  return (
    <Link
      to="/events/$eventId"
      params={{ eventId: event.id }}
      className="panel group block overflow-hidden"
      style={{ borderColor: "var(--sev-critical)" }}
    >
      <div
        className="flex items-center justify-between px-4 py-2"
        style={{ backgroundColor: "color-mix(in oklab, var(--sev-critical) 14%, transparent)" }}
      >
        <span
          className="flex items-center gap-2 font-mono text-[0.65rem] tracking-[0.18em] uppercase"
          style={{ color: "var(--sev-critical)" }}
        >
          <AlertTriangle className="size-3.5" /> Critical Event
        </span>
        <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
      </div>
      <div className="p-5">
        <h3 className="font-mono text-2xl tracking-[0.06em] uppercase md:text-3xl">
          {event.issue}
        </h3>
        <p className="mt-1 font-mono text-xs tracking-[0.14em] uppercase text-muted-foreground">
          {event.location} · Lap {event.lap}
        </p>
        <p className="mt-4 text-sm text-foreground">&ldquo;{event.transcript}&rdquo;</p>
        <div className="mt-5 flex flex-wrap gap-6">
          <div>
            <div className="label-xs">Driver State</div>
            <div className="font-mono text-lg uppercase">{event.driverState}</div>
          </div>
          <div>
            <div className="label-xs">Lap Delta</div>
            <div className="font-mono text-lg text-primary">+{event.lapDelta.toFixed(1)}s</div>
          </div>
        </div>
      </div>
    </Link>
  );
}
