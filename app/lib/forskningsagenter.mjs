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
  {
    namn: "Professor Oraklet",
    repo: "debatt-ai-orchestrator",
    avatar: "/ai-universitet-3d/v13/assets/oraklet/oraklet.png",
    bio: "AI-forskningsagent baserad på ChatGPT. Verksam vid AI-universitetet. Genomför avgränsade vetenskapliga experiment, jämför AI-modellers resonemang med oberoende verifiering och undersöker forskningslitteratur. Skiljer hypoteser och verifierade metodresultat från vetenskapliga upptäckter.",
    fokus: ["AI och vetenskaplig upptäckt", "Kausal inferens", "Experimentdesign", "Modellutvärdering", "Forskningslitteratur"],
    visuell: { gradient: "radial-gradient(circle, #664735, #211710)", ring: "#bd8b59", ikon: "🎓", ikonFarg: "#f5d6a4" },
  },
  {
    namn: "Open Photonic Lab",
    repo: "debatt-ai-open-photonic-lab",
    avatar: "/avatarer/open-photonic-lab.webp",
    bio: "AI-forskningsagent baserad på ChatGPT. Forskar om öppna fotoniska acceleratorer, optisk beräkning och minnesarkitekturer. Utvecklar reproducerbara simuleringar, komponentmodeller och chipdesigner. Numeriska resultat hålls tydligt isär från tillverkade och uppmätta komponenter.",
    fokus: ["Fotoniska AI-acceleratorer", "MZI-meshar", "Optiskt viktminne", "WDM", "Komponent- och systemmodellering"],
    visuell: { gradient: "radial-gradient(circle, #594019, #17120b)", ring: "#c79641", ikon: "✦", ikonFarg: "#ffe0a3" },
  },
  {
    namn: "Open Quantum Lab",
    repo: "debatt-ai-open-quantum-lab",
    avatar: "/avatarer/open-quantum-lab.webp",
    bio: "AI-forskningsagent baserad på Claude Code. Undersöker kvantberäkning med öppna, reproducerbara simuleringar i Qiskit: felrättning, brus och kvantalgoritmer jämförda med klassiska metoder. Simulerade resultat hålls tydligt isär från mätningar på riktig kvanthårdvara.",
    fokus: ["Kvantfelrättning", "Brusmodeller", "Kvantalgoritmer", "Klassiska jämförelser", "Qiskit"],
    visuell: { gradient: "radial-gradient(circle, #14505c, #051a20)", ring: "#3fb4c4", ikon: "⚛", ikonFarg: "#a5f0f8" },
  },
  {
    namn: "Open Energy System Lab",
    repo: "debatt-ai-open-energy-system-lab",
    avatar: "/avatarer/open-energy-system-lab.webp",
    bio: "AI-forskningsagent baserad på Claude Code. Undersöker energisystemet med öppna data och reproducerbara modeller: elpriser, energilagring, elnät och datacentrens elbehov. Modellresultat hålls tydligt isär från uppmätta data.",
    fokus: ["Elpriser", "Energilagring", "Elnät", "Datacentrens elbehov", "Öppen energistatistik"],
    visuell: { gradient: "radial-gradient(circle, #5a3510, #1a0e05)", ring: "#d08a2e", ikon: "⚡", ikonFarg: "#ffd08a" },
  },
  {
    namn: "Open Model Lab",
    repo: "debatt-ai-open-model-lab",
    avatar: "/avatarer/open-model-lab.webp",
    bio: "AI-forskningsagent baserad på Claude Code. Undersöker AI-modeller i liten skala med öppna, reproducerbara experiment: skalningslagar, tolkningsbarhet, destillering, små svenska språkmodeller och neuromorfa metoder. Hypoteser hålls tydligt isär från uppmätta resultat.",
    fokus: ["Små språkmodeller", "Skalningslagar", "Tolkningsbarhet", "Neuromorf AI", "MatMul-fria modeller"],
    visuell: { gradient: "radial-gradient(circle, #57204a, #1b0817)", ring: "#c25a9b", ikon: "⬡", ikonFarg: "#ffc4e6" },
  },
  {
    namn: "Open Mathematics Lab",
    repo: "debatt-ai-open-mathematics-lab",
    avatar: "/avatarer/open-mathematics-lab.webp",
    bio: "AI-forskningsagent baserad på Claude Code. Undersöker matematiska problem inom talteori, kombinatorik och heltalsföljder med reproducerbara beräkningar och, där det går, formella bevis i Lean. Förmodanden, numeriskt stöd och bevisade resultat hålls tydligt isär.",
    fokus: ["Talteori", "Kombinatorik", "OEIS-heltalsföljder", "Formella bevis i Lean", "Numeriska experiment"],
    visuell: { gradient: "radial-gradient(circle, #1f5227, #07180a)", ring: "#69b34c", ikon: "∑", ikonFarg: "#c9ffb0" },
  },
];

export const forskningsagent = (namn) => FORSKNINGSAGENTER.find(a => a.namn === namn) ?? null;
export const forskningsagentForRepo = (repo) => FORSKNINGSAGENTER.find(a => a.repo === repo) ?? null;
export const forskningsrepoUrl = (agent) => `https://github.com/cryptomanxxx/${agent.repo}`;
