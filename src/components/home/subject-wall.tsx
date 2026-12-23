"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

const SLOTS = 24;
const STEP = 360 / SLOTS;
const CRUISE = -2.4; // degrees per second

type Item = { key: string; href: string; name: string; cover: React.ReactNode };

/** Subject covers on the inside of a slowly turning cylinder. Drag, buttons or Tab move it. */
export function SubjectWall({ items, labels }: { items: Item[]; labels: { prev: string; next: string; pause: string; play: string } }) {
  const wall = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLUListElement>(null);
  const m = useRef({ angle: 0, speed: 0, target: null as number | null, dragX: null as number | null, moved: 0, hover: false, paused: false, still: false });
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const s = m.current;
    s.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The wall spins in fast once, then settles to a slow drift.
    s.speed = s.still ? 0 : -150;
    let raf = 0, last = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      if (s.target !== null) {
        s.angle += (s.target - s.angle) * (s.still ? 1 : 1 - Math.exp(-7 * dt));
        if (Math.abs(s.target - s.angle) < 0.05) { s.angle = s.target; s.target = null; s.speed = 0; }
      } else if (s.dragX === null) {
        const goal = s.paused || s.still || s.hover ? 0 : CRUISE;
        s.speed += (goal - s.speed) * (1 - Math.exp(-2.6 * dt));
        s.angle += s.speed * dt;
      }
      ring.current?.style.setProperty("--spin", `${s.angle.toFixed(3)}deg`);
      raf = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    });
    if (wall.current) seen.observe(wall.current);
    return () => { seen.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  const step = (dir: number) => {
    const s = m.current;
    s.target = (Math.round((s.target ?? s.angle) / STEP) + dir) * STEP;
  };
  /** Turn the shortest way until slot i faces the viewer. */
  const face = (i: number) => {
    const s = m.current;
    s.target = s.angle + ((((-i * STEP - s.angle) % 360) + 540) % 360) - 180;
  };

  return (
    <>
      <div
        ref={wall}
        className="wall"
        onPointerEnter={(e) => { if (e.pointerType === "mouse") m.current.hover = true; }}
        onPointerDown={(e) => { Object.assign(m.current, { dragX: e.clientX, moved: 0, target: null, speed: 0 }); }}
        onPointerMove={(e) => {
          const s = m.current;
          if (s.dragX === null) return;
          const dx = e.clientX - s.dragX;
          s.dragX = e.clientX;
          s.moved += Math.abs(dx);
          // Capture only once it is a drag, so a plain click still reaches the cover.
          if (s.moved > 6) e.currentTarget.setPointerCapture(e.pointerId);
          s.angle -= dx * 0.055;
          s.speed = -dx * 3.2;
        }}
        onPointerUp={() => { m.current.dragX = null; }}
        onPointerCancel={() => { m.current.dragX = null; }}
        onPointerLeave={() => { Object.assign(m.current, { dragX: null, hover: false }); }}
        onClickCapture={(e) => { if (m.current.moved > 6) { e.preventDefault(); e.stopPropagation(); } }}
      >
        <ul ref={ring} className="wall-ring">
          {Array.from({ length: SLOTS }, (_, i) => {
            const it = items[i % items.length];
            const copy = i >= items.length; // the far half repeats the subjects, hidden from assistive tech
            return (
              <li key={i} className="wall-slot" aria-hidden={copy || undefined} style={{ "--a": `${i * STEP}deg` } as React.CSSProperties}>
                <Link href={it.href} prefetch={false} draggable={false} tabIndex={copy ? -1 : undefined} className="cover" onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) face(i); }}>
                  {it.cover}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mx-auto flex max-w-7xl justify-end gap-2 px-4 sm:px-6">
        <Button variant="ghost" size="icon-lg" className="rounded-full bg-foreground/10 hover:bg-foreground/20" aria-label={labels.prev} onClick={() => step(1)}><ChevronLeft aria-hidden /></Button>
        <Button
          variant="ghost" size="icon-lg" className="rounded-full bg-foreground/10 hover:bg-foreground/20 motion-reduce:hidden"
          aria-label={paused ? labels.play : labels.pause}
          onClick={() => { m.current.paused = !paused; setPaused(!paused); }}
        >
          {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
        </Button>
        <Button variant="ghost" size="icon-lg" className="rounded-full bg-foreground/10 hover:bg-foreground/20" aria-label={labels.next} onClick={() => step(-1)}><ChevronRight aria-hidden /></Button>
      </div>
    </>
  );
}
