import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "Abdelhamid Ouanes · Tech lead et développeur full-stack",
  description:
    "Tech lead, chef de projet et Scrum Master, développeur front-end devenu full-stack. Adaptabilité, esprit critique et IA au service de projets qui comptent.",
};

export const viewport: Viewport = {
  themeColor: "#f2f2ee",
};

// Light is the default whatever the OS says; dark only when the visitor chose it.
const themeScript = `try{if(localStorage.getItem('theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body id="top">{children}</body>
    </html>
  );
}
