import Image from "next/image";
import { useEffect, useRef } from "react";
import s from "./landing.module.css";

export default function Eye({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    const art = canvas.parentElement!;
    if (!ctx || paused) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      visible = false,
      x = 0,
      y = 0,
      dx = 0,
      dy = 0,
      scroll = 0,
      last = 0;
    const move = (e: PointerEvent) => {
      dx = (e.clientX / innerWidth - 0.5) * 26;
      dy = (e.clientY / innerHeight - 0.5) * 20;
    };
    const update = () => {
      scroll = Math.min(1, Math.max(0, (scrollY / innerHeight) * 1.6));
    };
    const draw = (time: number) => {
      frame = requestAnimationFrame(draw);
      if (time - last < 30) return;
      last = time;
      x += (dx - x) * 0.09;
      y += (dy - y) * 0.09;
      art.style.transform = `translate3d(${x}px,${y}px,0)`;
      art.style.opacity = String(1 - scroll * 0.94);
      ctx.clearRect(0, 0, 900, 600);
      const count = innerWidth < 900 ? 110 : 260;
      for (let i = 0; i < count; i++) {
        const u = (i * 0.618 + time * 0.000046) % 1;
        const spread = (((i * 73) % 101) - 50) * (1 + scroll * 6);
        const v =
          290 +
          (i % 2 ? 1 : -1) * Math.sin(Math.PI * u) * 118 +
          spread +
          28 * Math.sin(7 * u + time * 0.001 + (i % 5));
        ctx.globalAlpha =
          Math.sin(u * Math.PI) * (0.58 + 0.4 * Math.cos(i + time * 0.003));
        ctx.fillStyle = i % 4 ? "#47adff" : "#e4ffff";
        ctx.beginPath();
        ctx.arc(900 * u, v, i % 7 === 0 ? 2 : 1, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !reduce.matches && !document.hidden) {
        update();
        frame = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, 900, 600);
        art.style.transform = "";
        art.style.opacity = "";
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    window.addEventListener("pointermove", move);
    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    return () => {
      visible = false;
      sync();
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", update);
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
    };
  }, [paused]);
  return (
    <div className={s.eye} aria-hidden="true">
      <Image
        src="/shadow-eye.webp"
        alt=""
        fill
        preload
        sizes="(max-width:760px) 110vw, 68vw"
      />
      <canvas ref={ref} width="900" height="600" />
    </div>
  );
}
