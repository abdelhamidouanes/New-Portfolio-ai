"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { classes } from "@/lib/content";
import styles from "./ClassSelect.module.css";

export default function ClassSelect() {
  const [index, setIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = classes[index];

  function select(i: number) {
    const next = (i + classes.length) % classes.length;
    setIndex(next);
    tabs.current[next]?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const keys: Record<string, () => void> = {
      ArrowDown: () => select(index + 1),
      ArrowRight: () => select(index + 1),
      ArrowUp: () => select(index - 1),
      ArrowLeft: () => select(index - 1),
      Home: () => select(0),
      End: () => select(classes.length - 1),
    };
    const action = keys[e.key];
    if (action) {
      e.preventDefault();
      action();
    }
  }

  return (
    <section id="classes" className={styles.section} aria-labelledby="classes-title">
      <div className="wrap">
        <h2 id="classes-title" className="section-title">
          Classe&nbsp;: multiclasse
        </h2>
        <p className="section-intro">
          Cinq rôles, une même façon de travailler. Choisissez une classe pour voir ce que j&apos;y apporte.
        </p>

        <div className={styles.select}>
          <div role="tablist" aria-label="Classes" className={styles.tabs} onKeyDown={onKeyDown}>
            {classes.map((c, i) => {
              const selected = i === index;
              return (
                <button
                  key={c.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${c.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${c.id}`}
                  tabIndex={selected ? 0 : -1}
                  className={styles.tab}
                  onClick={() => setIndex(i)}
                >
                  {c.name}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`panel-${active.id}`}
            aria-labelledby={`tab-${active.id}`}
            tabIndex={0}
            className={styles.panel}
          >
            <div key={active.id} className={styles.panelBody}>
              <h3 className={styles.panelTitle}>{active.name}</h3>
              <p className={styles.summary}>{active.summary}</p>
              <ul className={styles.abilities} aria-label="Capacités">
                {active.abilities.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
