import type { RadioEvent } from "@/lib/demo-data";
import { Panel } from "./primitives";

export function AiAnalysisPanel({ event }: { event: RadioEvent }) {
  return (
    <Panel title="AI Engineering Analysis" bodyClassName="space-y-5">
      <div>
        <h4 className="label-xs">Evidence</h4>
        <ul className="mt-2 space-y-1.5">
          {event.evidence.map((e) => (
            <li key={e} className="flex gap-2 text-sm text-foreground">
              <span className="font-mono text-primary">→</span>
              <span>{e}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <h4 className="label-xs">Probable Cause</h4>
          <p className="mt-1.5 font-mono text-sm uppercase">{event.probableCause}</p>
        </div>
        <div>
          <h4 className="label-xs">Performance Impact</h4>
          <p className="mt-1.5 font-mono text-2xl text-primary">+{event.lapDelta.toFixed(1)}s</p>
        </div>
      </div>
      <div>
        <h4 className="label-xs">Recommended Investigation</h4>
        <ul className="mt-2 space-y-1.5">
          {event.investigation.map((e) => (
            <li key={e} className="flex gap-2 text-sm text-foreground">
              <span className="font-mono text-primary">→</span>
              <span>{e}</span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}
