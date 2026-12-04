# DESIGN.md — Portfolio

Direction : **geek / gamer, minimaliste, raffiné**. Un écran de jeu épuré
plutôt qu'un site « gaming » chargé. Le geek se lit dans les détails (un dé
à 20 faces en 3D, la sélection de classe, les raccourcis clavier), pas dans
la décoration.

Cette direction repose sur le brief, sans comparaison avec des sites réels
(le serveur UXKIN n'est pas joignable depuis cet environnement).

## Principes

1. **Une seule audace : le d20.** Le dé 3D du hero est l'élément mémorable.
   Tout le reste est calme et discipliné.
2. **Le vocabulaire du jeu porte le contenu.** Rôles = classes, soft skills
   = passifs, projets = quêtes. C'est la structure, pas un habillage.
3. **Le savoir-faire front se prouve, il ne s'annonce pas.** Moteur 3D écrit
   à la main, navigation clavier complète, mouvement réduit respecté.
4. **Jour par défaut.** Le mode sombre existe, mais seulement à la demande.

## Couleur

| Token            | Jour      | Nuit      | Rôle |
|------------------|-----------|-----------|------|
| `--paper`        | `#F2F2EE` | `#141416` | Fond de page (blanc cassé neutre, pas crème) |
| `--surface`      | `#FFFFFF` | `#1C1C1F` | Panneaux en relief (sélecteur de classe, boutons secondaires) |
| `--ink`          | `#1B1B1E` | `#ECECE6` | Texte principal, traits forts |
| `--muted`        | `#5C5C63` | `#9A9AA2` | Texte secondaire (5.9:1 sur paper) |
| `--line`         | `#DADAD3` | `#2E2E33` | Bordures, séparateurs, grille |
| `--signal`       | `#FF5A00` | `#FF6A1A` | Orange signal : fonds d'action, dé, état actif. Jamais en petit texte sur fond clair |
| `--signal-ink`   | `#B83D00` | `#FF7A2E` | Orange lisible pour le petit texte et les liens (5:1) |
| `--on-signal`    | `#1B1B1E` | `#141416` | Texte posé sur `--signal` (5.5:1) |

Orange signal vif plutôt que terre cuite : c'est l'orange de l'ingénierie et
du matériel, pas celui de l'éditorial.

## Typographie

- **Archivo** (variable, axes `wght` 100–900 et `wdth` 62–125)
  - Titres : largeur étendue (`wdth 125`), graisse 800, interlignage serré.
  - Corps : largeur normale (`wdth 100`), graisse 400–500.
- **JetBrains Mono** : uniquement pour ce qui est réellement du « code » ou de
  la donnée vivante — raccourcis clavier, coordonnées du curseur, résultat du
  jet de dé. Jamais en étiquette décorative, jamais en capitales.

Échelle (px) : 13 · 15 · 17 (corps) · 20 · 26 · 36 · 52 · `clamp(56, 9vw, 128)` (nom).
Lignes de 60–72 caractères max (`--measure: 62ch`).

## Espacement

Base 4 px : `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s5` 24 · `--s6` 32 ·
`--s7` 48 · `--s8` 64 · `--s9` 96 · `--s10` 144.
Contenu : `--wrap: 1200px`, gouttière 24 px (16 px sous 480 px).
Sections : `--s10` en desktop, `--s9` en mobile.

## Forme et profondeur

- **Chanfrein** (`--chamfer: 10px`) : coins coupés à 45°, la signature HUD.
  Réservé aux boutons primaires et au panneau du sélecteur de classe.
- Rayon `2px` pour les petits éléments (touches clavier, champs).
- Pas d'ombres. Le relief vient du contraste `paper` / `surface` et des bordures.

## Composants

- **Bouton primaire** : fond `--signal`, texte `--on-signal`, chanfrein.
  Survol : fond `--ink`, texte `--paper`. Focus : contour 2 px `--signal` décalé.
- **Bouton secondaire** : fond `--surface`, bordure `--line`, texte `--ink`.
- **Lien** : `--signal-ink`, soulignement 1 px décalé, plus épais au survol.
- **Touche clavier** (`kbd`) : mono 13 px, bordure `--line`, rayon 2 px.
- **Sélecteur de classe** : onglets ARIA (flèches gauche/droite), l'onglet actif
  porte un trait `--signal`.

## Mouvement

- Le dé suit la souris (interpolation douce), se lance au clic ou avec `R`.
- Un seul moment orchestré au chargement : le dé apparaît en tournant.
- Pas d'apparitions en cascade au scroll.
- `prefers-reduced-motion` : dé figé (rotation manuelle seulement), aucune transition.

## Iconographie

Traits fins de 1.5 px dessinés en SVG inline, aucune librairie d'icônes, aucun emoji.
