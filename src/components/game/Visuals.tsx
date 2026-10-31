import type { Visual } from "@/game/questions";

export function VisualView({ v }: { v: Visual }) {
  if (v.kind === "clock") return <Clock h={v.h} m={v.m} />;
  if (v.kind === "grid") return <Grid x={v.x} y={v.y} />;
  return (
    <div className="flex justify-center gap-6">
      {v.parts.map((p, i) => <Pie key={i} n={p.n} d={p.d} label={v.parts.length > 1 ? `${p.n}/${p.d}` : undefined} />)}
    </div>
  );
}

function Clock({ h, m }: { h: number; m: number }) {
  const hourA = ((h % 12) + m / 60) * 30, minA = m * 6;
  return (
    <svg viewBox="-110 -110 220 220" className="mx-auto h-44 w-44">
      <circle r="100" className="fill-card stroke-primary" strokeWidth="6" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i + 1) * 30 * Math.PI) / 180;
        return <text key={i} x={Math.sin(a) * 78} y={-Math.cos(a) * 78 + 6} textAnchor="middle" className="fill-foreground font-display text-[16px]">{i + 1}</text>;
      })}
      {Array.from({ length: 60 }, (_, i) => (
        <line key={i} x1="0" y1="-96" x2="0" y2={i % 5 ? "-92" : "-88"} transform={`rotate(${i * 6})`} className="stroke-muted-foreground" strokeWidth={i % 5 ? 1 : 2} />
      ))}
      <line x1="0" y1="0" x2="0" y2="-50" transform={`rotate(${hourA})`} className="stroke-foreground" strokeWidth="8" strokeLinecap="round" />
      <line x1="0" y1="0" x2="0" y2="-80" transform={`rotate(${minA})`} className="stroke-primary" strokeWidth="5" strokeLinecap="round" />
      <circle r="7" className="fill-primary" />
    </svg>
  );
}

function Grid({ x, y }: { x: number; y: number }) {
  const N = 5, S = 22;
  return (
    <svg viewBox={`${-N * S - 14} ${-N * S - 14} ${2 * N * S + 28} ${2 * N * S + 28}`} className="mx-auto h-56 w-56">
      {Array.from({ length: 2 * N + 1 }, (_, i) => {
        const p = (i - N) * S;
        return (
          <g key={i}>
            <line x1={p} y1={-N * S} x2={p} y2={N * S} className={i === N ? "stroke-foreground" : "stroke-border"} strokeWidth={i === N ? 2 : 1} />
            <line x1={-N * S} y1={p} x2={N * S} y2={p} className={i === N ? "stroke-foreground" : "stroke-border"} strokeWidth={i === N ? 2 : 1} />
            {i !== N && <text x={p} y={12} textAnchor="middle" className="fill-muted-foreground text-[8px]">{i - N}</text>}
            {i !== N && <text x={-5} y={-p + 3} textAnchor="end" className="fill-muted-foreground text-[8px]">{i - N}</text>}
          </g>
        );
      })}
      <circle cx={x * S} cy={-y * S} r="9" className="animate-pulse fill-accent" />
      <text x={x * S} y={-y * S + 4} textAnchor="middle" className="text-[11px]">💎</text>
    </svg>
  );
}

function Pie({ n, d, label }: { n: number; d: number; label?: string | undefined }) {
  const R = 60;
  return (
    <div className="text-center">
      <svg viewBox="-66 -66 132 132" className="h-32 w-32">
        {Array.from({ length: d }, (_, i) => {
          const a0 = (i / d) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2;
          const path = d === 1 ? "" : `M0 0 L${R * Math.cos(a0)} ${R * Math.sin(a0)} A${R} ${R} 0 ${1 / d > 0.5 ? 1 : 0} 1 ${R * Math.cos(a1)} ${R * Math.sin(a1)} Z`;
          return <path key={i} d={path} className={i < n ? "fill-primary stroke-background" : "fill-muted stroke-background"} strokeWidth="2" />;
        })}
      </svg>
      {label && <div className="font-display text-lg">{label}</div>}
    </div>
  );
}
