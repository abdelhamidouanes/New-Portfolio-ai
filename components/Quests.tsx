import styles from "./Quests.module.css";

// Placeholder until real projects are provided.
export default function Quests() {
  return (
    <section id="quetes" className={styles.section} aria-labelledby="quetes-title">
      <div className="wrap">
        <h2 id="quetes-title" className="section-title">
          Quêtes
        </h2>
        <p className="section-intro">Les projets que j&apos;ai menés, du cadrage à la mise en production.</p>

        <div className={styles.locked}>
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" className={styles.icon}>
            <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
              <rect x="5" y="10.5" width="14" height="10" rx="1" />
              <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
              <path d="M12 14.5v2" strokeLinecap="round" />
            </g>
          </svg>
          <p className={styles.lockedTitle}>Quêtes verrouillées pour l&apos;instant</p>
          <p className={styles.lockedText}>Les études de cas arrivent avec la prochaine mise à jour.</p>
        </div>
      </div>
    </section>
  );
}
