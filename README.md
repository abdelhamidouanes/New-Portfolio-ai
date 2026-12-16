# Portfolio

Next.js 16 (export statique) + TypeScript, CSS Modules, sans librairie d'UI.
Direction visuelle et tokens : voir [DESIGN.md](DESIGN.md).

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # génère le site statique dans out/
```

- Contenu (textes, rôles, soft skills) : `lib/content.ts`
- Dé 3D du hero (moteur maison, canvas 2D) : `components/D20.tsx`

## Aperçu autonome

```bash
npm run preview:build   # génère preview-dist/ (index.html, app.js, app.css, fonts/)
```

Une version du site rendue côté client, avec un panneau pour comparer les
variantes du hero (`A` dé, `B` carte, `C` blocs) et les teintes d'orange.
Tous les chemins sont relatifs : le dossier s'ouvre depuis n'importe quel hôte.
Source : `preview/entry.tsx`, build : `scripts/build-preview.mjs`.
