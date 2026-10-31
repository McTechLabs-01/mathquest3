import { useCallback, useRef, useState } from "react";

export type Float = { id: number; text: string; crit?: boolean; heal?: boolean; x: number; y: number };
type Particle = { id: number; x: number; y: number; dx: number; dy: number; hue: number };

/** Screen shake, floating damage numbers, and particle bursts. */
export function useFx() {
  const [shake, setShake] = useState(0);
  const [floats, setFloats] = useState<Float[]>([]);
  const [parts, setParts] = useState<Particle[]>([]);
  const idRef = useRef(0);

  const doShake = useCallback((strength = 1) => {
    setShake(strength);
    setTimeout(() => setShake(0), 450);
  }, []);
  const float = useCallback((f: Omit<Float, "id">) => {
    const id = ++idRef.current;
    setFloats((a) => [...a, { ...f, id }]);
    setTimeout(() => setFloats((a) => a.filter((x) => x.id !== id)), 1100);
  }, []);
  const burst = useCallback((x: number, y: number, hue = 45, n = 18) => {
    const ps = Array.from({ length: n }, () => {
      const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 90;
      return { id: ++idRef.current, x, y, dx: Math.cos(a) * s, dy: Math.sin(a) * s, hue: hue + Math.random() * 40 - 20 };
    });
    setParts((p) => [...p, ...ps]);
    setTimeout(() => setParts((p) => p.filter((q) => !ps.includes(q))), 800);
  }, []);

  const layer = (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {parts.map((p) => (
        <span key={p.id} className="particle" style={{ left: `${p.x}%`, top: `${p.y}%`, ["--dx" as string]: `${p.dx}px`, ["--dy" as string]: `${p.dy}px`, background: `oklch(0.8 0.2 ${p.hue})` }} />
      ))}
      {floats.map((f) => (
        <span key={f.id} className={`dmg-float font-display ${f.crit ? "text-4xl text-crit" : "text-2xl"} ${f.heal ? "text-success" : f.crit ? "" : "text-foreground"}`} style={{ left: `${f.x}%`, top: `${f.y}%` }}>
          {f.text}
        </span>
      ))}
    </div>
  );
  const shakeClass = shake ? (shake > 1 ? "shake-big" : "shake") : "";
  return { doShake, float, burst, layer, shakeClass };
}
