"use client";

import { useEffect, useRef } from "react";
import styles from "./D20.module.css";

/*
 * A hand-rolled 3D renderer for a d20 (icosahedron) on a 2D canvas.
 * No library: quaternion orientation, perspective projection, flat shading.
 * - follows the pointer with a soft tilt
 * - click, tap, flick or press R to roll; it lands on the face that faces you
 * - the intro roll always lands on a natural 20
 * - prefers-reduced-motion: no idle spin, no tilt, rolls resolve instantly
 */

type Vec3 = [number, number, number];
type Quat = [number, number, number, number]; // x, y, z, w

const PHI = (1 + Math.sqrt(5)) / 2;

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const len = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: Vec3): Vec3 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

const qMul = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const qNorm = (q: Quat): Quat => {
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};
const qAxisAngle = (axis: Vec3, angle: number): Quat => {
  const [x, y, z] = norm(axis);
  const s = Math.sin(angle / 2);
  return [x * s, y * s, z * s, Math.cos(angle / 2)];
};
const qRotate = (q: Quat, v: Vec3): Vec3 => {
  const u: Vec3 = [q[0], q[1], q[2]];
  const t = scale(cross(u, v), 2);
  return add(add(v, scale(t, q[3])), cross(u, t));
};
const qFromUnitVectors = (from: Vec3, to: Vec3): Quat => {
  const d = dot(from, to);
  if (d < -0.999999) {
    const axis = Math.abs(from[0]) < 0.9 ? cross([1, 0, 0], from) : cross([0, 1, 0], from);
    return qAxisAngle(axis, Math.PI);
  }
  const c = cross(from, to);
  return qNorm([c[0], c[1], c[2], 1 + d]);
};
const qSlerp = (a: Quat, b: Quat, t: number): Quat => {
  let cos = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  let bb = b;
  if (cos < 0) {
    cos = -cos;
    bb = [-b[0], -b[1], -b[2], -b[3]];
  }
  if (cos > 0.9995) {
    return qNorm([
      a[0] + (bb[0] - a[0]) * t,
      a[1] + (bb[1] - a[1]) * t,
      a[2] + (bb[2] - a[2]) * t,
      a[3] + (bb[3] - a[3]) * t,
    ]);
  }
  const theta = Math.acos(cos);
  const sin = Math.sin(theta);
  const wa = Math.sin((1 - t) * theta) / sin;
  const wb = Math.sin(t * theta) / sin;
  return [
    a[0] * wa + bb[0] * wb,
    a[1] * wa + bb[1] * wb,
    a[2] * wa + bb[2] * wb,
    a[3] * wa + bb[3] * wb,
  ];
};
const qAngle = (a: Quat, b: Quat) => {
  const d = Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]);
  return 2 * Math.acos(Math.min(1, d));
};

/* ---------- Geometry, computed once ---------- */

const VERTS: Vec3[] = (
  [
    [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
    [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
    [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
  ] as Vec3[]
).map(norm);

const EDGE_LEN = len(sub(VERTS[0], VERTS[1]));
const isEdge = (i: number, j: number) => Math.abs(len(sub(VERTS[i], VERTS[j])) - EDGE_LEN) < 1e-6;

const EDGES: [number, number][] = [];
for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (isEdge(i, j)) EDGES.push([i, j]);

type Face = { v: [number, number, number]; normal: Vec3; center: Vec3; edges: number[] };
const FACES: Face[] = [];
for (let i = 0; i < 12; i++)
  for (let j = i + 1; j < 12; j++)
    for (let k = j + 1; k < 12; k++) {
      if (!isEdge(i, j) || !isEdge(j, k) || !isEdge(i, k)) continue;
      const center = scale(add(add(VERTS[i], VERTS[j]), VERTS[k]), 1 / 3);
      let v: [number, number, number] = [i, j, k];
      let n = cross(sub(VERTS[j], VERTS[i]), sub(VERTS[k], VERTS[i]));
      if (dot(n, center) < 0) {
        v = [i, k, j];
        n = scale(n, -1);
      }
      const edges = EDGES.map((e, idx) => (v.includes(e[0]) && v.includes(e[1]) ? idx : -1)).filter((x) => x >= 0);
      FACES.push({ v, normal: norm(n), center, edges });
    }

// Opposite faces sum to 21, like a real d20.
const FACE_NUMBERS: number[] = new Array(FACES.length).fill(0);
{
  let next = 1;
  FACES.forEach((f, i) => {
    if (FACE_NUMBERS[i]) return;
    const opp = FACES.findIndex((g) => dot(g.normal, f.normal) < -0.999);
    FACE_NUMBERS[i] = next;
    FACE_NUMBERS[opp] = 21 - next;
    next++;
  });
}
const FACE_OF_20 = FACE_NUMBERS.indexOf(20);

/* ---------- Component ---------- */

type Palette = { surface: string; ink: string; muted: string; line: string; signal: string; onSignal: string };

export type D20Props = {
  /** Called with null when a roll starts and with the face value when it lands. */
  onResult?: (value: number | null) => void;
  /** Called with the pointer position normalised to [-1, 1] around the die. */
  onPointer?: (x: number, y: number) => void;
};

type Mode = "rolling" | "settling" | "hold" | "idle";

export default function D20({ onResult, onPointer }: D20Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const callbacks = useRef({ onResult, onPointer });
  callbacks.current = { onResult, onPointer };

  useEffect(() => {
    const canvas = canvasRef.current;
    const button = buttonRef.current;
    if (!canvas || !button) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let height = 0;
    let palette: Palette = readPalette();

    // State
    let q: Quat = qNorm(qAxisAngle([1, 0.6, 0.2], 2.4));
    let omega: Vec3 = [0, 0, 0];
    let mode: Mode = "idle";
    let forcedFace: number | null = null;
    let target: Quat | null = null;
    let holdUntil = 0;
    let tilt = [0, 0];
    let tiltTarget = [0, 0];
    let visible = true;
    let raf = 0;
    let last = performance.now();

    // Drag state
    let dragging = false;
    let dragMoved = 0;
    let lastPt: [number, number] = [0, 0];
    let lastPtTime = 0;
    let dragVel: [number, number] = [0, 0];

    function readPalette(): Palette {
      const cs = getComputedStyle(document.documentElement);
      const v = (n: string) => cs.getPropertyValue(n).trim();
      return {
        surface: v("--surface"),
        ink: v("--ink"),
        muted: v("--muted"),
        line: v("--line"),
        signal: v("--signal"),
        onSignal: v("--on-signal"),
      };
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

    function nearestFace(orientation: Quat) {
      let best = 0;
      let bestZ = -Infinity;
      FACES.forEach((f, i) => {
        const z = qRotate(orientation, f.normal)[2];
        if (z > bestZ) {
          bestZ = z;
          best = i;
        }
      });
      return best;
    }

    function settleTarget(face: number): Quat {
      const n = qRotate(q, FACES[face].normal);
      return qNorm(qMul(qFromUnitVectors(n, [0, 0, 1]), q));
    }

    function roll(force: number | null = null, velocity?: Vec3) {
      forcedFace = force;
      callbacks.current.onResult?.(null);
      if (reduced.matches) {
        const face = force ?? Math.floor(Math.random() * FACES.length);
        q = qMul(qAxisAngle([0, 0, 1], Math.random() * Math.PI * 2), q);
        q = settleTarget(face);
        land(face);
        draw();
        return;
      }
      const rand = () => (Math.random() - 0.5) * 2;
      omega = velocity ?? [rand() * 9, rand() * 9 + 6, rand() * 4];
      mode = "rolling";
      kick();
    }

    function land(face: number) {
      mode = "hold";
      holdUntil = performance.now() + 3500;
      callbacks.current.onResult?.(FACE_NUMBERS[face]);
    }

    function step(dt: number) {
      if (mode === "rolling") {
        const w = len(omega);
        if (w > 1e-6) q = qNorm(qMul(qAxisAngle(omega, w * dt), q));
        omega = scale(omega, Math.exp(-1.7 * dt));
        if (w < 1.4) {
          const face = forcedFace ?? nearestFace(q);
          target = settleTarget(face);
          forcedFace = face;
          mode = "settling";
        }
      } else if (mode === "settling" && target) {
        q = qSlerp(q, target, 1 - Math.exp(-7 * dt));
        if (qAngle(q, target) < 0.002) {
          q = target;
          target = null;
          land(forcedFace ?? nearestFace(q));
        }
      } else if (mode === "hold") {
        if (performance.now() > holdUntil) mode = "idle";
      } else if (mode === "idle" && !reduced.matches && !dragging) {
        q = qNorm(qMul(qAxisAngle([0.15, 1, 0.05], 0.22 * dt), q));
      }

      const k = reduced.matches ? 1 : 1 - Math.exp(-5 * dt);
      const tt = reduced.matches ? [0, 0] : tiltTarget;
      tilt = [tilt[0] + (tt[0] - tilt[0]) * k, tilt[1] + (tt[1] - tilt[1]) * k];
    }

    function draw() {
      if (!width || !height) return;
      const c = ctx!;
      c.clearRect(0, 0, width, height);

      const size = Math.min(width, height);
      const R = size * 0.36;
      const cx = width / 2;
      const cy = height / 2 - size * 0.03;
      const D = 4.2;

      const tiltQ = qMul(qAxisAngle([0, 1, 0], tilt[1]), qAxisAngle([1, 0, 0], tilt[0]));
      const orientation = qMul(tiltQ, q);

      const world = VERTS.map((v) => qRotate(orientation, v));
      const proj = world.map(([x, y, z]) => {
        const s = D / (D - z);
        return [cx + x * s * R, cy - y * s * R] as [number, number];
      });

      // Ground shadow
      const sy = cy + R * 1.18;
      const grad = c.createRadialGradient(cx, sy, 0, cx, sy, R * 0.85);
      grad.addColorStop(0, withAlpha(palette.ink, 0.12));
      grad.addColorStop(1, withAlpha(palette.ink, 0));
      c.save();
      c.translate(cx, sy);
      c.scale(1, 0.16);
      c.translate(-cx, -sy);
      c.fillStyle = grad;
      c.beginPath();
      c.arc(cx, sy, R * 0.85, 0, Math.PI * 2);
      c.fill();
      c.restore();

      const cam: Vec3 = [0, 0, D];
      const faces = FACES.map((f, i) => {
        const n = qRotate(orientation, f.normal);
        const center = qRotate(orientation, f.center);
        const facing = dot(n, norm(sub(cam, center)));
        return { i, f, n, center, facing };
      });
      const front = faces.filter((f) => f.facing > 0).sort((a, b) => a.center[2] - b.center[2]);
      const hero = front.reduce((a, b) => (b.n[2] > a.n[2] ? b : a), front[0]);

      // Hidden edges: dashed blueprint lines
      const frontEdges = new Set<number>();
      front.forEach((f) => f.f.edges.forEach((e) => frontEdges.add(e)));
      c.save();
      c.setLineDash([2, 5]);
      c.lineWidth = 1;
      c.strokeStyle = withAlpha(palette.muted, 0.45);
      c.beginPath();
      EDGES.forEach(([a, b], idx) => {
        if (frontEdges.has(idx)) return;
        c.moveTo(proj[a][0], proj[a][1]);
        c.lineTo(proj[b][0], proj[b][1]);
      });
      c.stroke();
      c.restore();

      // Faces
      const light = norm([-0.45, 0.65, 0.9]);
      c.lineJoin = "round";
      front.forEach((f) => {
        const [a, b, d] = f.f.v;
        c.beginPath();
        c.moveTo(proj[a][0], proj[a][1]);
        c.lineTo(proj[b][0], proj[b][1]);
        c.lineTo(proj[d][0], proj[d][1]);
        c.closePath();
        if (f === hero) {
          c.fillStyle = palette.signal;
          c.fill();
        } else {
          c.fillStyle = palette.surface;
          c.fill();
          const lambert = Math.max(0, dot(f.n, light));
          c.fillStyle = withAlpha(palette.ink, (1 - lambert) * 0.09);
          c.fill();
        }
      });

      // Visible edges
      c.lineWidth = 1.25;
      c.strokeStyle = palette.ink;
      c.beginPath();
      frontEdges.forEach((idx) => {
        const [a, b] = EDGES[idx];
        c.moveTo(proj[a][0], proj[a][1]);
        c.lineTo(proj[b][0], proj[b][1]);
      });
      c.stroke();

      // Face numbers
      c.textAlign = "center";
      c.textBaseline = "middle";
      front.forEach((f) => {
        const t = Math.min(1, Math.max(0, (f.n[2] - 0.38) / 0.4));
        if (t <= 0) return;
        const [x, y, z] = f.center;
        const s = D / (D - z);
        const px = cx + x * s * R;
        const py = cy - y * s * R;
        const isHero = f === hero;
        const fs = R * (isHero ? 0.2 : 0.13) * (0.6 + 0.4 * f.n[2]);
        const value = FACE_NUMBERS[f.i];
        c.font = `${isHero ? 700 : 500} ${fs}px "JetBrains Mono Variable", ui-monospace, monospace`;
        c.fillStyle = isHero ? palette.onSignal : withAlpha(palette.muted, t);
        c.fillText(String(value), px, py);
        if (value === 6 || value === 9) {
          // Real dice underline 6 and 9 so they can't be confused.
          const w = c.measureText(String(value)).width;
          c.fillRect(px - w / 2, py + fs * 0.45, w, Math.max(1, fs * 0.07));
        }
      });
    }

    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      step(dt);
      draw();
      const animating = mode === "rolling" || mode === "settling" || dragging;
      const tiltMoving = Math.abs(tilt[0] - tiltTarget[0]) + Math.abs(tilt[1] - tiltTarget[1]) > 1e-4;
      const continuous = !reduced.matches && (mode === "idle" || mode === "hold");
      if (visible && (animating || tiltMoving || continuous)) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = 0;
      }
    }

    function kick() {
      if (!raf && visible) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    /* ---------- Input ---------- */

    function onPointerMove(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const rect = canvas!.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2)));
      tiltTarget = [ny * 0.45, nx * 0.6];
      callbacks.current.onPointer?.(nx, ny);
      kick();
    }

    function onPointerLeave() {
      tiltTarget = [0, 0];
      kick();
    }

    function onDown(e: PointerEvent) {
      dragging = true;
      dragMoved = 0;
      lastPt = [e.clientX, e.clientY];
      lastPtTime = performance.now();
      dragVel = [0, 0];
      button!.setPointerCapture(e.pointerId);
      if (mode !== "rolling") mode = "idle";
      kick();
    }

    function onDrag(e: PointerEvent) {
      if (!dragging) return;
      const dx = e.clientX - lastPt[0];
      const dy = e.clientY - lastPt[1];
      const now = performance.now();
      const dts = Math.max(1, now - lastPtTime) / 1000;
      lastPt = [e.clientX, e.clientY];
      lastPtTime = now;
      dragMoved += Math.abs(dx) + Math.abs(dy);
      const d = Math.hypot(dx, dy);
      if (d > 0 && mode !== "rolling") {
        q = qNorm(qMul(qAxisAngle([dy, dx, 0], d * 0.012), q));
      }
      dragVel = [dx / dts, dy / dts];
    }

    function onUp(e: PointerEvent) {
      if (!dragging) return;
      dragging = false;
      if (button!.hasPointerCapture(e.pointerId)) button!.releasePointerCapture(e.pointerId);
      const speed = Math.hypot(dragVel[0], dragVel[1]);
      if (dragMoved < 6) {
        roll();
      } else if (speed > 600 && performance.now() - lastPtTime < 80) {
        // Flick: throw the die in the direction of the gesture.
        roll(null, [dragVel[1] * 0.012, dragVel[0] * 0.012, (Math.random() - 0.5) * 3]);
      } else {
        kick();
      }
    }

    function onKey(e: KeyboardEvent) {
      if (e.key !== "r" && e.key !== "R") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      roll();
    }

    function onButtonKey(e: KeyboardEvent) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        roll();
      }
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && document.visibilityState === "visible";
      if (visible) kick();
    });
    io.observe(canvas);

    const onVisibility = () => {
      visible = document.visibilityState === "visible";
      if (visible) kick();
    };

    const mo = new MutationObserver(() => {
      palette = readPalette();
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // Redraw once web fonts are ready so face numbers use the right face.
    document.fonts?.ready.then(() => draw());

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVisibility);
    button.addEventListener("pointerdown", onDown);
    button.addEventListener("pointermove", onDrag);
    button.addEventListener("pointerup", onUp);
    button.addEventListener("pointercancel", onUp);
    button.addEventListener("keydown", onButtonKey);

    resize();
    // The one orchestrated moment: an intro roll that always lands on a natural 20.
    roll(FACE_OF_20, [2.2, 7.5, 1.2]);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
      button.removeEventListener("pointerdown", onDown);
      button.removeEventListener("pointermove", onDrag);
      button.removeEventListener("pointerup", onUp);
      button.removeEventListener("pointercancel", onUp);
      button.removeEventListener("keydown", onButtonKey);
    };
  }, []);

  return (
    <button ref={buttonRef} type="button" className={styles.stage} aria-label="Lancer le dé à 20 faces">
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
    </button>
  );
}

function withAlpha(color: string, alpha: number) {
  const hex = color.replace("#", "");
  if (hex.length !== 6) return color;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
