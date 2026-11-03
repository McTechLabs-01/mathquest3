import { useEffect, useRef, useState } from "react";
import { Eraser, PencilLine, Trash2, X } from "lucide-react";

const COLORS = ["var(--neon-1)", "var(--neon-2)", "var(--neon-3)"];

/** Slide-out neon scratchpad for working out answers by hand. */
export function Scratchpad() {
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState(0);
  const [erase, setErase] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const c = canvas.current;
    if (!c || !open) return;
    const rect = c.getBoundingClientRect();
    if (c.width !== rect.width * 2) {
      const img = c.width ? c.getContext("2d")!.getImageData(0, 0, c.width, c.height) : null;
      c.width = rect.width * 2; c.height = rect.height * 2;
      if (img) c.getContext("2d")!.putImageData(img, 0, 0);
    }
  }, [open]);

  const pos = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) * 2, y: (e.clientY - r.top) * 2 };
  };
  const down = (e: React.PointerEvent) => { canvas.current!.setPointerCapture(e.pointerId); drawing.current = pos(e); };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const ctx = canvas.current!.getContext("2d")!;
    const p = pos(e);
    const col = getComputedStyle(document.documentElement).getPropertyValue((COLORS[color] ?? "var(--neon-1)").slice(4, -1)).trim();
    ctx.globalCompositeOperation = erase ? "destination-out" : "source-over";
    ctx.strokeStyle = col; ctx.lineWidth = erase ? 40 : 6; ctx.lineCap = "round";
    ctx.shadowColor = col; ctx.shadowBlur = erase ? 0 : 14;
    ctx.beginPath(); ctx.moveTo(drawing.current.x, drawing.current.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    drawing.current = p;
  };
  const clear = () => { const c = canvas.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); };

  return (
    <>
      <button onClick={() => setOpen(true)} aria-label="Open scratchpad" className="fixed bottom-[5.5rem] right-3 z-40 flex h-11 w-11 md:h-12 md:w-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground shadow-glow md:bottom-6">
        <PencilLine className="h-5 w-5" />
      </button>
      <div className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-pad shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center gap-2 border-b border-border/40 p-3">
          <span className="font-display text-lg text-pad-foreground">Scratchpad</span>
          <div className="ml-auto flex items-center gap-2">
            {COLORS.map((c, i) => (
              <button key={c} aria-label={`Ink ${i + 1}`} onClick={() => { setColor(i); setErase(false); }} className={`h-7 w-7 rounded-full border-2 ${color === i && !erase ? "border-pad-foreground" : "border-transparent"}`} style={{ background: c, boxShadow: `0 0 10px ${c}` }} />
            ))}
            <button aria-label="Eraser" onClick={() => setErase(!erase)} className={`rounded-md p-1.5 ${erase ? "bg-pad-foreground/20" : ""} text-pad-foreground`}><Eraser className="h-5 w-5" /></button>
            <button aria-label="Clear" onClick={clear} className="rounded-md p-1.5 text-pad-foreground"><Trash2 className="h-5 w-5" /></button>
            <button aria-label="Close scratchpad" onClick={() => setOpen(false)} className="rounded-md p-1.5 text-pad-foreground"><X className="h-5 w-5" /></button>
          </div>
        </div>
        <canvas ref={canvas} onPointerDown={down} onPointerMove={move} onPointerUp={() => (drawing.current = null)} className="pad-grid flex-1 touch-none" />
      </div>
    </>
  );
}
