import { passives } from "@/lib/content";
import styles from "./Passives.module.css";

export default function Passives() {
  return (
    <section id="passifs" className={styles.section} aria-labelledby="passifs-title">
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.head}>
          <h2 id="passifs-title" className="section-title">
            Ce que l&apos;IA ne remplace pas
          </h2>
          <p className="section-intro">
            Mes passifs&nbsp;: des compétences toujours actives, quel que soit le rôle. L&apos;IA accélère le
            travail, elles décident de ce qu&apos;on en fait.
          </p>
        </div>

        <dl className={styles.list}>
          {passives.map((p) => (
            <div key={p.name} className={styles.item}>
              <dt className={styles.name}>{p.name}</dt>
              <dd className={styles.text}>{p.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
