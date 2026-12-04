"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/lib/content";
import {
  type Vec3,
  type Quat,
  add,
  sub,
  scale,
  dot,
  norm,
  qMul,
  qAxisAngle,
  qRotate,
  readPalette,
  withAlpha,
  type Palette,
} from "@/lib/three-lite";
import styles from "./D20.module.css";

/*
 * The visitor's initials built from voxels, rendered on a 2D canvas.
 * - assembles on load (the one orchestrated moment)
 * - tilts toward the pointer
 * - click or tap bursts the blocks; springs bring them back
 * - prefers-reduced-motion: static, no burst animation
 */

const GLYPHS: Record<string, string[]> = {
  A: [".###.", "#...#", "#####", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", ".###."],
  B: ["####.", "#...#", "####.", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "####.", "#....", "#####"],
  H: ["#...#", "#...#", "#####", "#...#", "#...#"],
  M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#"],
  S: [".####", "#....", ".###.", "....#", "####."],
};

const DEPTH = 2;

type Voxel = { home: Vec3; offset: Vec3; vel: Vec3 };

const DIRS: Vec3[] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];

function buildVoxels(text: string): { voxels: Voxel[] } {
  const letters = text.toUpperCase().split("");
  const cols = letters.length * 5 + (letters.length - 1);
  const voxels: Voxel[] = [];
  letters.forEach((ch, li) => {
    const glyph = GLYPHS[ch] ?? GLYPHS.O;
    glyph.forEach((row, r) => {
      row.split("").forEach((cell, c) => {
        if (cell !== "#") return;
        for (let z = 0; z < DEPTH; z++) {
          const x = li * 6 + c - (cols - 1) / 2;
          const y = 2 - r;
          const zz = z - (DEPTH - 1) / 2;
          voxels.push({ home: [x, y, -zz], offset: [0, 0, 0], vel: [0, 0, 0] });
        }
      });
    });
  });
  return { voxels };
}

export default function VoxelMonogram({ onPointer }: { onPointer?: (x: number, y: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const cb = useRef(onPointer);
  cb.current = onPointer;

  useEffect(() => {
    const canvas = canvasRef.current;
    const button = buttonRef.current;
    if (!canvas || !button) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const { voxels } = buildVoxels(`${profile.firstName[0]}${profile.lastName[0]}`);
    const index = new Map(voxels.map((v, i) => [v.home.join(","), i]));
    // Each face knows the voxel it touches when assembled (-1 if none). Touching
    // faces are hidden while the blocks are home, and shown once they burst apart.
    const faces = voxels.flatMap((v, vi) =>
      DIRS.map((d) => ({
        vi,
        d,
        neighbour: index.get([v.home[0] + d[0], v.home[1] + d[1], v.home[2] + d[2]].join(",")) ?? -1,
      })),
    );
    const displaced = (v: Voxel) => Math.abs(v.offset[0]) + Math.abs(v.offset[1]) + Math.abs(v.offset[2]) > 0.08;

    let palette: Palette = readPalette();
    let width = 0;
    let height = 0;
    let tilt = [0, 0];
    let tiltTarget = [0, 0];
    let t = 0;
    let raf = 0;
    let last = performance.now();
    let visible = true;
    let settled = false;

    function scatter(strength: number) {
      voxels.forEach((v) => {
        const dir = norm(add(v.home, [(Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 8]));
        v.vel = add(v.vel, scale(dir, strength * (0.6 + Math.random() * 0.8)));
      });
      settled = false;
      kick();
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function step(dt: number) {
      t += dt;
      let energy = 0;
      voxels.forEach((v) => {
        // Damped spring back home.
        const acc = sub(scale(v.offset, -55), scale(v.vel, 9));
        v.vel = add(v.vel, scale(acc, dt));
        v.offset = add(v.offset, scale(v.vel, dt));
        energy += Math.abs(v.offset[0]) + Math.abs(v.offset[1]) + Math.abs(v.offset[2]) + Math.abs(v.vel[0]);
      });
      if (energy < 0.01) {
        voxels.forEach((v) => {
          v.offset = [0, 0, 0];
          v.vel = [0, 0, 0];
        });
        settled = true;
      }
      const k = 1 - Math.exp(-5 * dt);
      tilt = [tilt[0] + (tiltTarget[0] - tilt[0]) * k, tilt[1] + (tiltTarget[1] - tilt[1]) * k];
    }

    function draw() {
      if (!width || !height) return;
      const c = ctx!;
      c.clearRect(0, 0, width, height);

      const size = Math.min(width, height);
      const u = size / 14.5; // pixels per voxel
      const cx = width / 2;
      const cy = height / 2 - u * 0.4;
      const D = 34;

      const sway = reduced.matches ? 0 : Math.sin(t * 0.5) * 0.12;
      const q: Quat = qMul(
        qMul(qAxisAngle([0, 1, 0], -0.42 + sway + tilt[1]), qAxisAngle([1, 0, 0], 0.32 + tilt[0])),
        qAxisAngle([0, 0, 1], 0),
      );

      const project = (p: Vec3) => {
        const s = D / (D - p[2]);
        return [cx + p[0] * s * u, cy - p[1] * s * u] as [number, number];
      };

      // Ground shadow
      const sy = cy + u * 5.2;
      c.save();
      c.translate(cx, sy);
      c.scale(1, 0.12);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, u * 7);
      g.addColorStop(0, withAlpha(palette.ink, 0.13));
      g.addColorStop(1, withAlpha(palette.ink, 0));
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, u * 7, 0, Math.PI * 2);
      c.fill();
      c.restore();

      const cam: Vec3 = [0, 0, D];
      const light = norm([-0.5, 0.8, 0.6]);
      const list: { pts: [number, number][]; z: number; n: Vec3; front: boolean }[] = [];

      faces.forEach(({ vi, d, neighbour }) => {
        const v = voxels[vi];
        if (neighbour >= 0 && !displaced(v) && !displaced(voxels[neighbour])) return;
        const center = add(v.home, v.offset);
        const n = qRotate(q, d);
        const fc = qRotate(q, add(center, scale(d, 0.5)));
        if (dot(n, sub(cam, fc)) <= 0) return;
        // Two axes spanning the face
        const a: Vec3 = d[0] !== 0 ? [0, 1, 0] : [1, 0, 0];
        const b: Vec3 = d[2] !== 0 ? [0, 1, 0] : d[1] !== 0 ? [0, 0, 1] : [0, 0, 1];
        const base = add(center, scale(d, 0.5));
        const corners: Vec3[] = [
          add(add(base, scale(a, 0.5)), scale(b, 0.5)),
          add(add(base, scale(a, -0.5)), scale(b, 0.5)),
          add(add(base, scale(a, -0.5)), scale(b, -0.5)),
          add(add(base, scale(a, 0.5)), scale(b, -0.5)),
        ].map((p) => qRotate(q, p));
        list.push({ pts: corners.map(project), z: fc[2], n, front: d[2] === 1 });
      });

      list.sort((p, q2) => p.z - q2.z);
      c.lineJoin = "round";
      c.lineWidth = 1;
      list.forEach((f) => {
        c.beginPath();
        c.moveTo(f.pts[0][0], f.pts[0][1]);
        for (let i = 1; i < 4; i++) c.lineTo(f.pts[i][0], f.pts[i][1]);
        c.closePath();
        if (f.front) {
          c.fillStyle = palette.signal;
          c.fill();
        } else {
          c.fillStyle = palette.surface;
          c.fill();
          const lambert = Math.max(0, dot(f.n, light));
          c.fillStyle = withAlpha(palette.ink, (1 - lambert) * 0.14);
          c.fill();
        }
        c.strokeStyle = withAlpha(palette.ink, 0.9);
        c.stroke();
      });
    }

    function frame(now: number) {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      step(dt);
      draw();
      const tiltMoving = Math.abs(tilt[0] - tiltTarget[0]) + Math.abs(tilt[1] - tiltTarget[1]) > 1e-4;
      if (visible && (!reduced.matches || !settled || tiltMoving)) raf = requestAnimationFrame(frame);
      else raf = 0;
    }

    function kick() {
      if (!raf && visible) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    function onMove(e: PointerEvent) {
      if (e.pointerType !== "mouse" || reduced.matches) return;
      const rect = canvas!.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2)));
      tiltTarget = [ny * 0.4, nx * 0.6];
      cb.current?.(nx, ny);
      kick();
    }

    function onLeave() {
      tiltTarget = [0, 0];
      kick();
    }

    function onClick() {
      if (reduced.matches) return;
      scatter(26);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    });
    io.observe(canvas);
    const mo = new MutationObserver(() => {
      palette = readPalette();
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    button.addEventListener("click", onClick);

    resize();
    if (!reduced.matches) {
      // Intro: blocks start scattered and snap together.
      voxels.forEach((v) => {
        v.offset = [(Math.random() - 0.5) * 14, 8 + Math.random() * 10, (Math.random() - 0.5) * 10];
      });
      settled = false;
    }
    kick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      button.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <button ref={buttonRef} type="button" className={styles.stage} aria-label="Disperser les blocs des initiales">
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
    </button>
  );
}
