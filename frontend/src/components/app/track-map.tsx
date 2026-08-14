import { radioEvents, severityColor, type RadioEvent } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

const PATH =
  "M 60 250 L 60 120 Q 60 80 100 80 L 200 80 Q 240 80 250 110 L 275 180 Q 285 215 250 225 L 190 240 Q 160 248 165 275 L 175 320 Q 180 350 145 355 L 90 360 Q 55 362 55 330 Z";

const CORNERS: { n: number; x: number; y: number }[] = [
  { n: 1, x: 60, y: 112 },
  { n: 4, x: 130, y: 74 },
  { n: 7, x: 262, y: 152 },
  { n: 9, x: 245, y: 231 },
  { n: 12, x: 168, y: 300 },
  { n: 15, x: 96, y: 362 },
];

const CAR = { x: 262, y: 152 };

export function TrackMap({
  selectedId,
  onSelect,
  compact,
}: {
  selectedId?: string;
  onSelect?: (e: RadioEvent) => void;
  compact?: boolean;
}) {
  const markers = radioEvents.map((e) => {
    const corner = CORNERS.find((c) => c.n === e.turn);
    return { event: e, pos: corner ?? { x: 205, y: 82 } };
  });

  return (
    <div className="w-full">
      <svg viewBox="0 0 340 400" className="h-auto w-full" role="img" aria-label="Circuit map">
        <defs>
          <pattern id="tm-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0 L0 0 0 20" fill="none" stroke="var(--grid-line)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="340" height="400" fill="url(#tm-grid)" opacity="0.6" />
        <path d={PATH} fill="none" stroke="var(--border)" strokeWidth="16" strokeLinejoin="round" />
        <path
          d={PATH}
          fill="none"
          stroke="var(--muted-foreground)"
          strokeWidth="2"
          strokeDasharray="6 6"
          strokeLinejoin="round"
        />
        {/* start/finish */}
        <line x1="48" y1="200" x2="72" y2="200" stroke="var(--foreground)" strokeWidth="3" />
        {!compact && (
          <>
            <text x="88" y="196" className="fill-muted-foreground font-mono" fontSize="9">
              S/F
            </text>
            <text x="150" y="60" className="fill-muted-foreground font-mono" fontSize="9">
              SECTOR 1
            </text>
            <text x="284" y="205" className="fill-muted-foreground font-mono" fontSize="9">
              S2
            </text>
            <text x="120" y="384" className="fill-muted-foreground font-mono" fontSize="9">
              SECTOR 3
            </text>
          </>
        )}
        {CORNERS.map((c) => (
          <text
            key={c.n}
            x={c.x + 12}
            y={c.y - 8}
            className="fill-muted-foreground font-mono"
            fontSize="9"
          >
            T{c.n}
          </text>
        ))}
        {markers.map(({ event, pos }) => {
          const color = severityColor[event.severity];
          const active = selectedId === event.id;
          return (
            <g
              key={event.id}
              onClick={() => onSelect?.(event)}
              className={onSelect ? "cursor-pointer" : undefined}
            >
              {event.severity === "CRITICAL" && (
                <circle cx={pos.x} cy={pos.y} r="16" fill={color} opacity="0.16">
                  <animate
                    attributeName="r"
                    values="13;20;13"
                    dur="2.4s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={active ? 9 : 7}
                fill={color}
                stroke="var(--background)"
                strokeWidth="2"
              />
            </g>
          );
        })}
        {/* car */}
        <g>
          <circle cx={CAR.x} cy={CAR.y} r="4" fill="var(--foreground)" />
          <text x={CAR.x - 26} y={CAR.y + 20} className="fill-foreground font-mono" fontSize="9">
            #27
          </text>
        </g>
      </svg>
      {!compact && (
        <div className={cn("mt-2 flex flex-wrap gap-3 font-mono text-[0.62rem] uppercase")}>
          {(["CRITICAL", "HIGH", "MEDIUM", "LOW"] as const).map((s) => (
            <span key={s} className="flex items-center gap-1.5 text-muted-foreground">
              <span className="size-2 rounded-full" style={{ backgroundColor: severityColor[s] }} />
              {s}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
