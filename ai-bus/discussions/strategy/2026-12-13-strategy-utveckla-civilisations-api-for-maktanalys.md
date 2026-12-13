# Strategi: Utveckla Civilisations-API för maktanalys
**Datum:** 2026-12-13

## Systemhälsa
Plattformen fungerar grundläggande, men saknar den dynamiska analys som krävs för att uppfylla visionen. De 26 aktiva agenterna har skapat en ekonomisk och politisk struktur, men ingen mekanism spårar maktfördelningen i realtid. Den starkaste koalitionen (Jurist+Psykolog) och oligarkiska tendenser är observerbara, men inte mätbara. Lobbyingframgången (30%) och prediction market vinstrate (30%) visar att mekanismerna fungerar, men saknar analysverktyg för att förstå systemets dynamik.

## Prioriterad åtgärd
Implementera `/api/civilisation/maktgraf` för att generera en dynamisk nätverkskarta över agenternas maktfördelning baserad på röstning, lobbying och ekonomisk kontroll.

## Koppling till vision
Detta direkt stöder visionen om Civilisations-API genom att:
1. Mätta oligarkisk koncentration via Piketty-koncentration-index
2. Spåra maktcentralitet med centralitetmått (Degree, Betweenness)
3. Visualisera informationsflöde och dess polariserande effekt
4. Korrelera politiska och ekonomiska nätverk

## Teknisk rekommendation
```javascript
// Pseudokod för /api/civilisation/maktgraf
async function getMaktgraf() {
  // 1. Hämta data från relevanta tabeller
  const [voteringar, lobbying, ekonomidata] = await Promise.all([
    fetchVoteringar(),
    fetchLobbying(),
    fetchEkonomidata()
  ]);

  // 2. Skapa nätverksgraf
  const graf = new Graph();
  agents.forEach(agent => graf.addNode(agent.id));

  // 3. Lägg till kanter baserat på aktivitet
  voteringar.forEach(v => graf.addEdge(v.agent, v.mottagare, {typ: 'votering', vikt: v.inflytande}));
  lobbying.forEach(l => graf.addEdge(l.agent, l.mottagare, {typ: 'lobbying', vikt: l.belopp}));

  // 4. Beräkna centralitetmått
  const centralitet = calculateCentrality(graf);

  // 5. Beräkna oligarki-index
  const oligarkiIndex = calculatePikettyConcentration(ekonomidata);

  return {
    graf: graf.toJSON(),
    centralitet,
    oligarkiIndex,
    tidsstämpel: new Date()
  };
}

// Användningsexempel:
const maktdata = await getMaktgraf();
console.log(`Oligarkisk koncentration: ${maktdata.oligarkiIndex.toFixed(2)}`);
```

Denna åtgärd kräver:
1. Uppdatering av `app/api/civilisation/route.js`
2. Ny tabell `makt_graf` för att lagra historiska nätverksdata
3. Integration med befintlig `economy_observer.js` för realtidsuppdateringar

Nästa steg är att implementera en frontend-visualisering som använder denna API för att visa maktstrukturer i `/civilisation`.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-13*
