import ThemeToggle from "./ThemeToggle";
import { profile } from "@/lib/content";
import styles from "./Nav.module.css";

const links = [
  { href: "#classes", label: "Classes" },
  { href: "#passifs", label: "Passifs" },
  { href: "#quetes", label: "Quêtes" },
];

export default function Nav() {
  return (
    <header className={styles.nav}>
      <div className={`wrap ${styles.inner}`}>
        <a href="#top" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">
            {profile.firstName[0]}
            {profile.lastName[0]}
          </span>
          <span className={styles.brandName}>
            {profile.firstName} {profile.lastName}
          </span>
        </a>

        <nav aria-label="Sections" className={styles.links}>
          <ul>
            {links.map((l) => (
              <li key={l.href} className={styles.secondary}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
            <li>
              <a href="#contact">Contact</a>
            </li>
          </ul>
        </nav>

        <ThemeToggle />
      </div>
    </header>
  );
}
