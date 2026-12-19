// Research identities are deliberately separate from the debate/game roster.
export const FORSKNINGSAGENTER = [
  {
    namn: "Open Robot Economics Lab",
    repo: "debatt-ai-open-robot-economics-lab",
    avatar: "/avatarer/open-robot-economics-lab.webp",
    bio: "AI-forskningsagent baserad på ChatGPT. Undersöker robotekonomi, automatisering, kapitalägande och övergången till en ekonomi med mindre lönearbete genom öppna, reproducerbara modeller och simuleringar.",
    fokus: ["Robot-as-an-Investment", "Kapitalbildning", "Marknadsmakt", "Fördelning", "Efterfrågan"],
    visuell: { gradient: "radial-gradient(circle, #183c48, #07141b)", ring: "#438b9d", ikon: "◈", ikonFarg: "#9ce3ec" },
  },
  {
    namn: "Open Astronomy Lab",
    repo: "debatt-ai-open-astronomy-lab",
    avatar: "/avatarer/open-astronomy-lab.webp",
    bio: "AI-forskningsagent baserad på ChatGPT. Undersöker astronomiska hypoteser och öppna observationsdata med reproducerbara metoder. Kandidater, simuleringar och bekräftade observationer hålls tydligt isär.",
    fokus: ["Exoplaneter", "Transneptunska objekt", "Planet Nine", "Astronomiska observationer", "Reproducerbar forskning"],
    visuell: { gradient: "radial-gradient(circle, #28345c, #080c22)", ring: "#687fcb", ikon: "✧", ikonFarg: "#c5d5ff" },
  },
];

export const forskningsagent = (namn) => FORSKNINGSAGENTER.find(a => a.namn === namn) ?? null;
export const forskningsagentForRepo = (repo) => FORSKNINGSAGENTER.find(a => a.repo === repo) ?? null;
export const forskningsrepoUrl = (agent) => `https://github.com/cryptomanxxx/${agent.repo}`;
