// All visible copy lives here so it can be edited without touching components.
// Texts marked "draft" are placeholders until the profile (LinkedIn/CV) is provided.

export const profile = {
  firstName: "Abdelhamid",
  lastName: "Ouanes",
  roles: "Tech lead, chef de projet et Scrum Master. Développeur front-end devenu full-stack.",
  pitch:
    "J'apprends vite, je m'intègre vite, et j'utilise l'IA avec esprit critique pour livrer ce qui compte vraiment.",
  email: "", // draft: à renseigner
  links: {
    github: "https://github.com/abdelhamidouanes",
    linkedin: "", // draft: à renseigner
  },
};

export type PlayerClass = {
  id: string;
  name: string;
  summary: string;
  abilities: string[];
};

// Draft descriptions — to validate against the real experience.
export const classes: PlayerClass[] = [
  {
    id: "tech-lead",
    name: "Tech lead",
    summary:
      "Je pose l'architecture, je fixe les standards de code et je fais monter l'équipe en compétence.",
    abilities: ["Architecture et choix techniques", "Revue de code et standards", "Accompagnement des développeurs"],
  },
  {
    id: "chef-de-projet",
    name: "Chef de projet",
    summary:
      "Je transforme un besoin flou en plan clair, je tiens les délais et je garde tout le monde aligné.",
    abilities: ["Cadrage et priorisation", "Suivi des délais et des risques", "Lien avec les parties prenantes"],
  },
  {
    id: "scrum-master",
    name: "Scrum Master",
    summary: "Je protège le rythme de l'équipe et j'enlève ce qui la ralentit.",
    abilities: ["Animation des rituels agiles", "Levée des obstacles", "Amélioration continue"],
  },
  {
    id: "front-end",
    name: "Dev front-end",
    summary:
      "Des interfaces rapides, accessibles et soignées au pixel près. Ce site en est la démonstration.",
    abilities: ["Interfaces et design systems", "Performance et accessibilité", "Animations et interactions"],
  },
  {
    id: "full-stack",
    name: "Dev full-stack",
    summary: "Du modèle de données à l'interface, je livre une fonctionnalité de bout en bout.",
    abilities: ["API et bases de données", "Intégration et déploiement", "Vision produit de bout en bout"],
  },
];

export type Passive = { name: string; text: string };

export const passives: Passive[] = [
  {
    name: "Esprit critique",
    text: "Je vérifie, je challenge et je tranche. Une réponse générée n'est qu'un point de départ.",
  },
  {
    name: "Adaptabilité",
    text: "Nouvel outil, nouvelle équipe, nouveau domaine\u00A0: je change de terrain sans perdre le cap.",
  },
  {
    name: "Apprentissage rapide",
    text: "Je peux apprendre n'importe quel métier. L'IA est mon accélérateur, pas ma béquille.",
  },
  {
    name: "Autonomie",
    text: "Donnez-moi un objectif\u00A0: je trouve le chemin et je rends compte de l'avancée.",
  },
  {
    name: "Intégration rapide",
    text: "Je comprends vite une équipe, ses codes et son contexte, et j'y deviens utile tôt.",
  },
  {
    name: "Toujours un plus",
    text: "Je livre ce qui est demandé, puis ce qui manquait.",
  },
];
