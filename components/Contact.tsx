import { profile } from "@/lib/content";
import styles from "./Contact.module.css";

export default function Contact() {
  const year = new Date().getFullYear();
  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-title">
      <div className="wrap">
        <h2 id="contact-title" className={styles.title}>
          Nouvelle partie&#8239;?
        </h2>
        <p className={styles.text}>
          Un projet à lancer, une équipe à renforcer, un poste de tech lead&nbsp;: parlons-en.
        </p>
        <div className={styles.actions}>
          <a className="btn btn-primary" href={profile.email ? `mailto:${profile.email}` : "#contact"}>
            M&apos;écrire
          </a>
          <a className="btn btn-secondary" href={profile.links.github} rel="me">
            GitHub
          </a>
          {profile.links.linkedin && (
            <a className="btn btn-secondary" href={profile.links.linkedin} rel="me">
              LinkedIn
            </a>
          )}
        </div>
      </div>

      <footer className="wrap">
        <div className={styles.footer}>
          <p>
            © {year} {profile.firstName} {profile.lastName}
          </p>
          <p>Conçu et codé à la main, sans template.</p>
        </div>
      </footer>
    </section>
  );
}
