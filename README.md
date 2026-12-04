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
