// Standalone preview of the portfolio: the same components, rendered client-side
// with a small panel to switch hero visual, orange shade and theme. Built by
// scripts/build-preview.mjs into preview-dist/ so it can be hosted from any folder.
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/jetbrains-mono";
import "../app/globals.css";
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import Nav from "@/components/Nav";
import Hero, { type HeroVisual } from "@/components/Hero";
import ClassSelect from "@/components/ClassSelect";
import Passives from "@/components/Passives";
import Quests from "@/components/Quests";
import Contact from "@/components/Contact";
import styles from "./Switcher.module.css";

const VISUALS: { id: HeroVisual; letter: string; label: string }[] = [
  { id: "d20", letter: "A", label: "Dé" },
  { id: "card", letter: "B", label: "Carte" },
  { id: "voxel", letter: "C", label: "Blocs" },
];

const SHADES = [
  { id: "mandarine", label: "Mandarine", signal: "#ff7a1f", ink: "#a84800", inkDark: "#ff8a3d" },
  { id: "signal", label: "Signal", signal: "#ff5a00", ink: "#b83d00", inkDark: "#ff7a2e" },
  { id: "sanguine", label: "Sanguine", signal: "#f24c1c", ink: "#b8320c", inkDark: "#ff6a44" },
];

function applyShade(id: string) {
  const shade = SHADES.find((s) => s.id === id) ?? SHADES[1];
  const root = document.documentElement;
  const dark = root.dataset.theme === "dark";
  root.style.setProperty("--signal", shade.signal);
  root.style.setProperty("--signal-ink", dark ? shade.inkDark : shade.ink);
  // Canvases re-read the palette when data-theme is set.
  root.setAttribute("data-theme", dark ? "dark" : "light");
}

function Switcher({
  visual,
  shade,
  onVisual,
  onShade,
}: {
  visual: HeroVisual;
  shade: string;
  onVisual: (v: HeroVisual) => void;
  onShade: (s: string) => void;
}) {
  const [open, setOpen] = useState(true);

  if (!open) {
    return (
      <button type="button" className={styles.reopen} onClick={() => setOpen(true)}>
        Variantes
      </button>
    );
  }

  return (
    <div className={styles.panel} role="region" aria-label="Variantes de l'aperçu">
      <fieldset className={styles.group}>
        <legend>Hero</legend>
        {VISUALS.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={visual === v.id}
            onClick={() => {
              onVisual(v.id);
              window.scrollTo({ top: 0 });
            }}
          >
            <span className={styles.letter}>{v.letter}</span> {v.label}
          </button>
        ))}
      </fieldset>
      <fieldset className={styles.group}>
        <legend>Orange</legend>
        {SHADES.map((s) => (
          <button key={s.id} type="button" aria-pressed={shade === s.id} onClick={() => onShade(s.id)}>
            <span className={styles.swatch} style={{ background: s.signal }} aria-hidden="true" />
            {s.label}
          </button>
        ))}
      </fieldset>
      <button type="button" className={styles.close} onClick={() => setOpen(false)} aria-label="Masquer le panneau">
        ×
      </button>
    </div>
  );
}

function Preview() {
  const [visual, setVisual] = useState<HeroVisual>("d20");
  const [shade, setShade] = useState("signal");

  useEffect(() => {
    applyShade(shade);
    // Keep the orange text tone right when the visitor switches theme.
    const mo = new MutationObserver(() => {
      const s = SHADES.find((x) => x.id === shade) ?? SHADES[1];
      const want = document.documentElement.dataset.theme === "dark" ? s.inkDark : s.ink;
      if (document.documentElement.style.getPropertyValue("--signal-ink") !== want) {
        document.documentElement.style.setProperty("--signal-ink", want);
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, [shade]);

  return (
    <>
      <a className="skip-link" href="#main">
        Aller au contenu
      </a>
      <Nav />
      <main id="main">
        <Hero key={visual} visual={visual} />
        <ClassSelect />
        <Passives />
        <Quests />
        <Contact />
      </main>
      <Switcher visual={visual} shade={shade} onVisual={setVisual} onShade={setShade} />
    </>
  );
}

const root = document.getElementById("root");
if (root) {
  root.textContent = "";
  createRoot(root).render(
    <StrictMode>
      <Preview />
    </StrictMode>,
  );
}
