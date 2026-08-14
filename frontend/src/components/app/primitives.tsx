import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import type { Severity } from "@/lib/demo-data";
import { severityColor } from "@/lib/demo-data";

// ── Shared recharts tooltip ──────────────────────────────────────────────────
export function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { dataKey: string; name: string; value: unknown; color: string }[];
  label?: string | number;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="panel px-3 py-2 font-mono text-xs shadow-sm">
      {label !== undefined && <div className="label-xs mb-1">Lap {label}</div>}
      {payload.map((p) => (
        <div key={p.dataKey} className="tabular-nums" style={{ color: p.color }}>
          {p.name}: {typeof p.value === "number" ? p.value.toFixed(2) : String(p.value ?? "")}
        </div>
      ))}
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("panel flex flex-col", className)}>
      {title && (
        <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <h2 className="label-xs">{title}</h2>
          {action}
        </header>
      )}
      <div className={cn("p-4", bodyClassName)}>{children}</div>
    </section>
  );
}

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xs border px-2 py-0.5 font-mono text-[0.62rem] tracking-[0.12em] uppercase",
        className,
      )}
      style={{
        color: severityColor[severity],
        borderColor: severityColor[severity],
        backgroundColor: `color-mix(in oklab, ${severityColor[severity]} 12%, transparent)`,
      }}
    >
      <span
        className="size-1.5 rounded-full"
        style={{ backgroundColor: severityColor[severity] }}
      />
      {severity}
    </span>
  );
}

export function MetricCard({
  label,
  value,
  unit,
  hint,
  accent,
  className,
}: {
  label: string;
  value: string | number;
  unit?: string;
  hint?: string;
  accent?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("panel px-4 py-3", className)}>
      <div className="label-xs">{label}</div>
      <div
        className={cn(
          "mt-1.5 font-mono text-2xl leading-none tracking-tight tabular-nums",
          accent ? "text-primary" : "text-foreground",
        )}
      >
        {value}
        {unit && <span className="ml-1 text-sm text-muted-foreground">{unit}</span>}
      </div>
      {hint && <div className="mt-1.5 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-5">
      <h1 className="font-mono text-lg tracking-[0.18em] uppercase">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      <div className="label-xs">No data</div>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
