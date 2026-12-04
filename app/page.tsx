import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import ClassSelect from "@/components/ClassSelect";
import Passives from "@/components/Passives";
import Quests from "@/components/Quests";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Aller au contenu
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <ClassSelect />
        <Passives />
        <Quests />
        <Contact />
      </main>
    </>
  );
}
