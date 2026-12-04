"use client";

import { useEffect, useRef, useState } from "react";
import { classes, passives, profile } from "@/lib/content";
import styles from "./PlayerCard.module.css";

/*
 * A collectible "player card" in pure CSS 3D:
 * - tilts toward the pointer, with layers at different depths (parallax)
 * - a glare and an orange foil follow the pointer
 * - click or tap flips it to show the unlocked classes
 * Stats are counted from the real content, never invented.
 */

export default function PlayerCard({ onPointer }: { onPointer?: (x: number, y: number) => void }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const cb = useRef(onPointer);
  cb.current = onPointer;

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let target = { x: 0, y: 0, gx: 50, gy: 30 };
    let current = { ...target };
    let raf = 0;

    function apply() {
      scene!.style.setProperty("--rx", `${(-current.y * 12).toFixed(2)}deg`);
      scene!.style.setProperty("--ry", `${(current.x * 18).toFixed(2)}deg`);
      scene!.style.setProperty("--gx", `${current.gx.toFixed(1)}%`);
      scene!.style.setProperty("--gy", `${current.gy.toFixed(1)}%`);
      scene!.style.setProperty("--tilt", Math.min(1, Math.hypot(current.x, current.y)).toFixed(3));
      scene!.style.setProperty("--sx", current.x.toFixed(3));
    }

    function frame() {
      const k = 0.12;
      current = {
        x: current.x + (target.x - current.x) * k,
        y: current.y + (target.y - current.y) * k,
        gx: current.gx + (target.gx - current.gx) * k,
        gy: current.gy + (target.gy - current.gy) * k,
      };
      apply();
      const moving =
        Math.abs(target.x - current.x) + Math.abs(target.y - current.y) + Math.abs(target.gx - current.gx) > 0.001;
      raf = moving ? requestAnimationFrame(frame) : 0;
    }

    function onMove(e: PointerEvent) {
      if (e.pointerType !== "mouse" || reduced.matches) return;
      const rect = scene!.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2)));
      target = { x: nx, y: ny, gx: 50 + nx * 50, gy: 50 + ny * 50 };
      scene!.dataset.active = "true";
      cb.current?.(nx, ny);
      if (!raf) raf = requestAnimationFrame(frame);
    }

    function onLeave() {
      target = { x: 0, y: 0, gx: 50, gy: 30 };
      delete scene!.dataset.active;
      if (!raf) raf = requestAnimationFrame(frame);
    }

    apply();
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const initials = `${profile.firstName[0]}${profile.lastName[0]}`;

  return (
    <div ref={sceneRef} className={styles.scene}>
      <div className={styles.shadow} aria-hidden="true" />
      <button
        type="button"
        className={styles.card}
        aria-pressed={flipped}
        aria-label={flipped ? "Carte joueur, verso : retourner au recto" : "Carte joueur : retourner la carte"}
        onClick={() => setFlipped((f) => !f)}
      >
        <span className={styles.tilt}>
          <span className={styles.flipper} data-flipped={flipped}>
            {/* Front */}
            <span className={`${styles.face} ${styles.front}`}>
              <span className={styles.top}>
                <span className={styles.mark}>{initials}</span>
                <span className={styles.class}>Multiclasse</span>
              </span>

              <span className={styles.art}>
                <span className={styles.artLines} aria-hidden="true" />
                <span className={styles.monogram}>{initials}</span>
                <span className={styles.foil} aria-hidden="true" />
              </span>

              <span className={styles.identity}>
                <span className={styles.name}>
                  {profile.firstName} {profile.lastName}
                </span>
                <span className={styles.roles}>Tech lead, chef de projet, Scrum Master, full-stack</span>
              </span>

              <span className={styles.stats}>
                <span className={styles.stat}>
                  <span className={styles.statValue}>{classes.length}</span>
                  <span className={styles.statLabel}>classes</span>
                </span>
                <span className={styles.stat}>
                  <span className={styles.statValue}>{passives.length}</span>
                  <span className={styles.statLabel}>passifs</span>
                </span>
                <span className={styles.stat}>
                  <span className={styles.statValue}>∞</span>
                  <span className={styles.statLabel}>curiosité</span>
                </span>
              </span>
              <span className={styles.glare} aria-hidden="true" />
            </span>

            {/* Back */}
            <span className={`${styles.face} ${styles.back}`}>
              <span className={styles.backTitle}>Classes débloquées</span>
              <span className={styles.backList}>
                {classes.map((c) => (
                  <span key={c.id} className={styles.backItem}>
                    {c.name}
                  </span>
                ))}
              </span>
              <span className={styles.backFoot}>
                <span className={styles.mark}>{initials}</span>
                <span>{passives.length} passifs actifs</span>
              </span>
              <span className={styles.glare} aria-hidden="true" />
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}
