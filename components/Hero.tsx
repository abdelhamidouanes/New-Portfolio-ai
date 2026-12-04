"use client";

import { useCallback, useRef, useState } from "react";
import D20 from "./D20";
import PlayerCard from "./PlayerCard";
import VoxelMonogram from "./VoxelMonogram";
import { profile } from "@/lib/content";
import styles from "./Hero.module.css";

export type HeroVisual = "d20" | "card" | "voxel";

const fmt = (n: number) => `${n < 0 ? "−" : "+"}${Math.abs(n).toFixed(2)}`;

function verdict(value: number) {
  if (value === 20) return "coup critique";
  if (value === 1) return "échec critique";
  return null;
}

const hints: Record<Exclude<HeroVisual, "d20">, { pointer: string; touch: string }> = {
  card: { pointer: "Clic sur la carte pour la retourner", touch: "Touchez la carte pour la retourner" },
  voxel: { pointer: "Clic sur les blocs pour les disperser", touch: "Touchez les blocs pour les disperser" },
};

export default function Hero({ visual = "d20" }: { visual?: HeroVisual }) {
  const coordsRef = useRef<HTMLSpanElement>(null);
  const [roll, setRoll] = useState<number | null>(null);

  const onPointer = useCallback((x: number, y: number) => {
    if (coordsRef.current) coordsRef.current.textContent = `x ${fmt(x)}  y ${fmt(-y)}`;
  }, []);

  const note = roll === null ? null : verdict(roll);

  return (
    <section className={styles.hero} aria-labelledby="hero-title" data-visual={visual}>
      <div className={styles.frame} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className={`wrap ${styles.grid}`}>
        <div className={styles.copy}>
          <h1 id="hero-title" className={styles.name}>
            <span>{profile.firstName}</span> <span>{profile.lastName}</span>
          </h1>
          <p className={styles.roles}>{profile.roles}</p>
          <p className={styles.pitch}>{profile.pitch}</p>
          <div className={styles.actions}>
            <a className="btn btn-primary" href="#classes">
              Explorer mon profil
            </a>
            <a className="btn btn-secondary" href="#contact">
              Me contacter
            </a>
          </div>
        </div>

        <div className={styles.stage}>
          {visual === "d20" && <D20 onResult={setRoll} onPointer={onPointer} />}
          {visual === "card" && <PlayerCard onPointer={onPointer} />}
          {visual === "voxel" && <VoxelMonogram onPointer={onPointer} />}
        </div>
      </div>

      <div className="wrap">
        <div className={styles.hud}>
          <span ref={coordsRef} className={styles.coords} aria-hidden="true">
            x +0.00  y +0.00
          </span>
          {visual === "d20" ? (
            <p className={styles.roll}>
              <span aria-live="polite">
                Jet <output className={styles.value}>{roll ?? "··"}</output>
                {note && <span className={styles.note}>{note}</span>}
              </span>
              <span className={styles.hint}>
                <span className={styles.hintPointer}>
                  <kbd>R</kbd> ou clic pour relancer
                </span>
                <span className={styles.hintTouch}>Touchez le dé pour le relancer</span>
              </span>
            </p>
          ) : (
            <p className={styles.roll}>
              <span className={styles.hint}>
                <span className={styles.hintPointer}>{hints[visual].pointer}</span>
                <span className={styles.hintTouch}>{hints[visual].touch}</span>
              </span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
