import { FORSKNINGSAGENTER } from "./forskningsagenter.mjs";

// Existing approximate local schedule (including representative times for recurring jobs).
const ALLA_KÖRNINGAR = [
  // ✅156: alla fyra artikeltyper i samma tidiga körning (03:17 UTC = 04:17
  // svensk vintertid), med en reserv två timmar senare.
  { h: 4,  m: 17, namn: "Nyhetsartiklar",  farg: "#4a9eff", ikon: "📰" },
  { h: 4,  m: 17, namn: "Debattartiklar",  farg: "#e879f9", ikon: "📝" },
  { h: 4,  m: 17, namn: "Repliker",        farg: "#4ade80", ikon: "💬" },
  { h: 4,  m: 17, namn: "Filmrecensioner", farg: "#e8b84a", ikon: "🎬" },
  { h: 5,  m: 30, namn: "Riksdagsval",     farg: "#e8d5a3", ikon: "🗳️" },
  { h: 6,  m: 30, namn: "Krisevents",      farg: "#f87171", ikon: "🌍" },
  { h: 8,  m: 0,  namn: "Nyhetsflöde",     farg: "#38bdf8", ikon: "📡" },
  { h: 8,  m: 5,  namn: "Nyhetsanalys",    farg: "#38bdf8", ikon: "🔎" },
  { h: 10, m: 30, namn: "Intern börs",     farg: "#e8d5a3", ikon: "📈" },
  { h: 11, m: 0,  namn: "Butiken",         farg: "#f59e0b", ikon: "🛍" },
  { h: 11, m: 30, namn: "Andrahandsmkn",   farg: "#e879f9", ikon: "🔨" },
  { h: 12, m: 0,  namn: "Parlamentet",     farg: "#a78bfa", ikon: "🏛" },
  { h: 12, m: 30, namn: "Lobbying",        farg: "#f87171", ikon: "💰" },
  { h: 13, m: 0,  namn: "Koalitioner",     farg: "#34d399", ikon: "🤝" },
  { h: 13, m: 30, namn: "Ekonomispel",     farg: "#e8d5a3", ikon: "💸" },
  { h: 13, m: 45, namn: "Ryktesspridning", farg: "#fb923c", ikon: "📢" },
  { h: 14, m: 0,  namn: "Konversationer",  farg: "#a78bfa", ikon: "🤖" },
  { h: 14, m: 30, namn: "Domstolen",       farg: "#e8d5a3", ikon: "⚖️" },
  { h: 18, m: 15, namn: "Intern börs",     farg: "#e8d5a3", ikon: "📈" },
];

// Source: daily autonomous-research coordinator, scheduled 09:30 UTC.
// One shared run, not four separate cron invocations or four guaranteed publications.
// Oraklet also has its existing UTC GitHub Actions research workflows.
const FORSKNINGS_REPON = [
  "debatt-ai-open-astronomy-lab",
  "debatt-ai-open-robot-economics-lab",
  "debatt-ai-orchestrator",
  "debatt-ai-open-photonic-lab",
];

const FORSKNINGS_KORNINGAR = [
  { id: "oraklet-experiment", h: 5, m: 17, namn: "Professor Oraklet – experiment", farg: "#f5d6a4", ikon: "🎓" },
  { id: "oraklet-matematik", h: 5, m: 23, veckodag: 1, namn: "Professor Oraklet – beräkningsexperiment", farg: "#f5d6a4", ikon: "🎓" },
  { id: "oraklet-insamling", h: 8, m: 17, namn: "Professor Oraklet – litteraturinsamling", farg: "#f5d6a4", ikon: "📚" },
  { id: "forskningscykel", h: 9, m: 30, namn: "AI-forskningsagenter – forskningscykel", farg: "#c5d5ff", ikon: "🔬", gemensam: true },
  { id: "oraklet-litteratur", h: 9, m: 41, namn: "Professor Oraklet – litteraturforskning", farg: "#f5d6a4", ikon: "📚" },
];

// Source: the Claude Code scheduled task, 22:40 Europe/Stockholm (local time, not UTC).
// One lab per evening, in this rotation counted from 2026-12-26. Keep in sync with the task.
const CLAUDE_REPON = [
  "debatt-ai-open-quantum-lab",
  "debatt-ai-open-energy-system-lab",
  "debatt-ai-open-model-lab",
  "debatt-ai-open-mathematics-lab",
];
const CLAUDE_START = Date.UTC(2026, 11, 26);

const stockholm = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Stockholm", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
});
function delar(ms) {
  return Object.fromEntries(stockholm.formatToParts(ms).filter(p => p.type !== "literal").map(p => [p.type, Number(p.value)]));
}
const kl = (h, m) => String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");

function schemaForDag(dag) {
  // All existing local entries occur after 04:00, past the Stockholm DST transition.
  // Noon's offset therefore applies even on the days that the clocks change.
  const localNoon = delar(dag + 12 * 3600000);
  const offset = (localNoon.hour - 12) * 3600000 + localNoon.minute * 60000;
  const entries = ALLA_KÖRNINGAR.map((k, i) => ({
    ...k, id: "ordinarie-" + i, tid: kl(k.h, k.m), start: dag + (k.h * 60 + k.m) * 60000 - offset,
  }));
  for (const k of FORSKNINGS_KORNINGAR) {
    if (k.veckodag !== undefined && new Date(dag).getUTCDay() !== k.veckodag) continue;
    const start = dag + (k.h * 60 + k.m) * 60000;
    const local = delar(start);
    entries.push({
      ...k, start, tid: kl(local.hour, local.minute),
      ...(k.gemensam ? { agenter: FORSKNINGS_REPON.map(repo => FORSKNINGSAGENTER.find(a => a.repo === repo)).filter(Boolean) } : {}),
    });
  }
  const agenter = CLAUDE_REPON.map(repo => FORSKNINGSAGENTER.find(a => a.repo === repo)).filter(Boolean);
  const tur = Math.round((dag - CLAUDE_START) / 86400000) % CLAUDE_REPON.length;
  const kvallens = FORSKNINGSAGENTER.find(a => a.repo === CLAUDE_REPON[(tur + CLAUDE_REPON.length) % CLAUDE_REPON.length]);
  entries.push({
    id: "claude-forskning", h: 22, m: 40, tid: kl(22, 40), start: dag + (22 * 60 + 40) * 60000 - offset,
    namn: `${kvallens.namn} – forskningspass`, farg: kvallens.visuell.ikonFarg, ikon: "🔬", agenter, kvallens,
  });
  return entries.sort((a, b) => a.start - b.start || Number(Boolean(b.gemensam)) - Number(Boolean(a.gemensam)));
}

export function beraknaDagensSchema(now = new Date()) {
  const ms = now.getTime();
  const local = delar(ms);
  const dag = Date.UTC(local.year, local.month - 1, local.day);
  const entries = schemaForDag(dag);
  const nextToday = entries.find(k => k.start > ms);
  const nextDayEntries = nextToday ? entries : schemaForDag(dag + 86400000);
  const next = nextToday ?? nextDayEntries[0];
  const samtidiga = nextDayEntries.filter(k => k.start === next.start).length;
  const diff = Math.ceil((next.start - ms) / 1000);
  const timeLeft = [Math.floor(diff / 3600), Math.floor(diff % 3600 / 60), diff % 60]
    .map(n => String(n).padStart(2, "0")).join(":");
  return { entries, next, nextToday: Boolean(nextToday), samtidiga, timeLeft, nowMs: ms };
}
