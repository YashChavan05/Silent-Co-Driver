export function DriverStateGauge({
  value,
  baseline,
  size = 180,
}: {
  value: number;
  baseline: number;
  size?: number;
}) {
  const r = 62;
  const c = Math.PI * r; // half circle
  const pct = Math.min(100, Math.max(0, value)) / 100;
  const basePct = Math.min(100, Math.max(0, baseline)) / 100;
  const angle = (a: number) => {
    const rad = Math.PI * (1 - a);
    return { x: 80 + r * Math.cos(rad), y: 80 - r * Math.sin(rad) };
  };
  const bp = angle(basePct);

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 160 96" width={size} height={size * 0.6} role="img" aria-label="Driver state gauge">
        <path
          d={`M 18 80 A ${r} ${r} 0 0 1 142 80`}
          fill="none"
          stroke="var(--border)"
          strokeWidth="10"
          strokeLinecap="butt"
        />
        <path
          d={`M 18 80 A ${r} ${r} 0 0 1 142 80`}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="10"
          strokeDasharray={`${c * pct} ${c}`}
          strokeLinecap="butt"
        />
        <line
          x1={80 + (r - 9) * Math.cos(Math.PI * (1 - basePct))}
          y1={80 - (r - 9) * Math.sin(Math.PI * (1 - basePct))}
          x2={bp.x + 5 * Math.cos(Math.PI * (1 - basePct))}
          y2={bp.y - 5 * Math.sin(Math.PI * (1 - basePct))}
          stroke="var(--foreground)"
          strokeWidth="2"
        />
        <text
          x="80"
          y="72"
          textAnchor="middle"
          className="fill-foreground font-mono"
          fontSize="26"
        >
          {value}
        </text>
      </svg>
      <div className="mt-1 flex gap-4 font-mono text-[0.62rem] tracking-[0.12em] uppercase text-muted-foreground">
        <span>Baseline {baseline}</span>
        <span className="text-primary">Dev +{value - baseline}</span>
      </div>
    </div>
  );
}
