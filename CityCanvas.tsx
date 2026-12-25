import { useEffect, useRef } from 'react';
import { BUILDINGS } from '@/game/ranks';

interface Citizen {
  x: number;
  y: number;
  dir: number;
  speed: number;
  hue: number;
  phase: number;
}

/** Stylized 2.5D isometric city canvas with animated chibi citizens. */
export default function CityCanvas({ onBuildingClick, unlocked }: {
  onBuildingClick: (id: string) => void;
  unlocked: (level: number) => boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onClickRef = useRef(onBuildingClick);
  onClickRef.current = onBuildingClick;
  const unlockedRef = useRef(unlocked);
  unlockedRef.current = unlocked;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let t = 0;
    const citizens: Citizen[] = Array.from({ length: 9 }, (_, i) => ({
      x: Math.random(), y: 0.35 + Math.random() * 0.5,
      dir: Math.random() > 0.5 ? 1 : -1,
      speed: 0.0004 + Math.random() * 0.0007,
      hue: [0, 210, 40, 340][i % 4],
      phase: Math.random() * Math.PI * 2,
    }));

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    function drawIsometricBox(
      cx: number, cy: number, w: number, d: number, h: number,
      wall: string, roof: string,
    ) {
      if (!ctx || !canvas) return;
      const W = canvas.width, H = canvas.height;
      const s = Math.min(W, H) / 100;
      const iw = w * s, id = d * s, ih = h * s;
      // top face (rhombus)
      ctx.beginPath();
      ctx.moveTo(cx, cy - ih);
      ctx.lineTo(cx + iw, cy - ih + id / 2);
      ctx.lineTo(cx, cy - ih + id);
      ctx.lineTo(cx - iw, cy - ih + id / 2);
      ctx.closePath();
      ctx.fillStyle = roof;
      ctx.fill();
      // left face
      ctx.beginPath();
      ctx.moveTo(cx - iw, cy - ih + id / 2);
      ctx.lineTo(cx, cy - ih + id);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx - iw, cy - id / 2);
      ctx.closePath();
      ctx.fillStyle = wall;
      ctx.fill();
      // right face
      ctx.beginPath();
      ctx.moveTo(cx + iw, cy - ih + id / 2);
      ctx.lineTo(cx, cy - ih + id);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + iw, cy - id / 2);
      ctx.closePath();
      ctx.fillStyle = shade(wall, -18);
      ctx.fill();
      ctx.strokeStyle = 'rgba(10,10,10,0.25)';
      ctx.lineWidth = 1 * dpr;
      ctx.stroke();
    }

    function shade(hex: string, amt: number) {
      const n = parseInt(hex.slice(1), 16);
      const r = Math.max(0, Math.min(255, (n >> 16) + amt));
      const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
      const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
      return `rgb(${r},${g},${b})`;
    }

    function drawCitizen(c: Citizen) {
      if (!ctx || !canvas) return;
      const W = canvas.width, H = canvas.height;
      const s = Math.min(W, H) / 100;
      const px = c.x * W;
      const py = (0.18 + c.y * 0.62) * H;
      const bob = Math.sin(t * 8 + c.phase) * s * 0.4;
      // shadow
      ctx.beginPath();
      ctx.ellipse(px, py + s * 2.2, s * 1.1, s * 0.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(10,10,10,0.18)';
      ctx.fill();
      // legs
      ctx.strokeStyle = '#0A0A0A';
      ctx.lineWidth = s * 0.5;
      const swing = Math.sin(t * 10 + c.phase) * s * 0.7 * c.dir;
      ctx.beginPath();
      ctx.moveTo(px - s * 0.3, py + s * 0.8);
      ctx.lineTo(px - s * 0.3 + swing, py + s * 2);
      ctx.moveTo(px + s * 0.3, py + s * 0.8);
      ctx.lineTo(px + s * 0.3 - swing, py + s * 2);
      ctx.stroke();
      // body
      ctx.beginPath();
      ctx.ellipse(px, py + s * 0.1, s * 0.85, s * 1.0, 0, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${c.hue}, 65%, 55%)`;
      ctx.fill();
      // head
      ctx.beginPath();
      ctx.arc(px, py - s * 1.3 + bob, s * 0.75, 0, Math.PI * 2);
      ctx.fillStyle = '#F5D0B5';
      ctx.fill();
      ctx.strokeStyle = '#0A0A0A';
      ctx.lineWidth = s * 0.12;
      ctx.stroke();
    }

    function drawCoin(px: number, py: number, r: number) {
      if (!ctx) return;
      const wobble = Math.abs(Math.sin(t * 2.2 + px * 0.01));
      ctx.beginPath();
      ctx.ellipse(px, py + Math.sin(t * 1.5 + px) * 4 * dpr, r * (0.3 + wobble * 0.7), r, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#DC143C';
      ctx.fill();
      ctx.strokeStyle = '#FF1E42';
      ctx.lineWidth = 2 * dpr;
      ctx.stroke();
    }

    function frame() {
      if (!ctx || !canvas) return;
      const W = canvas.width, H = canvas.height;
      t += 1 / 60;

      // sky / ground
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#FFF7F0');
      grad.addColorStop(1, '#FFE3D0');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // winding paths
      ctx.strokeStyle = '#F0CFA8';
      ctx.lineWidth = 10 * dpr;
      ctx.lineCap = 'round';
      for (const path of [
        [[10, 30], [40, 18], [66, 28], [82, 74]],
        [[16, 30], [24, 66], [52, 60], [78, 72]],
      ] as number[][][]) {
        ctx.beginPath();
        path.forEach(([x, y], i) => {
          const px = (x / 100) * W, py = (y / 100) * H;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.quadraticCurveTo(
            ((path[i - 1][0] + x) / 2 / 100) * W,
            ((path[i - 1][1] + y) / 2 / 100) * H,
            px, py,
          );
        });
        ctx.stroke();
      }

      // citizens walk
      for (const c of citizens) {
        c.x += c.speed * c.dir;
        if (c.x > 0.95) c.dir = -1;
        if (c.x < 0.05) c.dir = 1;
        drawCitizen(c);
      }

      // floating coins
      drawCoin(W * 0.3, H * 0.4, 7 * dpr);
      drawCoin(W * 0.6, H * 0.35, 6 * dpr);
      drawCoin(W * 0.85, H * 0.55, 6 * dpr);

      // buildings
      for (const b of BUILDINGS) {
        const cx = (b.x / 100) * W;
        const cy = (b.y / 100) * H + 10 * dpr;
        const isLocked = !unlockedRef.current(b.unlockLevel);
        const wall = isLocked ? '#B9B2AA' : b.color;
        drawIsometricBox(cx, cy, 11, 9, 14, wall, shade(isLocked ? '#B9B2AA' : b.color, 25));
        // door marker
        ctx.beginPath();
        ctx.arc(cx, cy - 2 * dpr, 3.2 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = isLocked ? 'rgba(10,10,10,0.35)' : '#FFFFFF';
        ctx.fill();
        ctx.fillStyle = isLocked ? '#FFFFFF' : '#0A0A0A';
        ctx.font = `${3.4 * dpr}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isLocked ? '🔒' : '→', cx, cy - 2 * dpr);
      }

      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    function hit(e: MouseEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * dpr;
      const my = (e.clientY - rect.top) * dpr;
      for (const b of BUILDINGS) {
        const cx = (b.x / 100) * canvas.width;
        const cy = (b.y / 100) * canvas.height + 10 * dpr;
        if (Math.abs(mx - cx) < 12 * dpr && Math.abs(my - cy) < 14 * dpr) {
          if (!unlockedRef.current(b.unlockLevel)) return;
          onClickRef.current(b.id);
          return;
        }
      }
    }
    canvas.addEventListener('click', hit);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('click', hit);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-[420px] rounded-3xl cursor-pointer shadow-inner" />;
}
