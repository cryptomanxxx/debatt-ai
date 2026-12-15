# Vision: Civilisations-API: Realtidsanalys av samhällsstrukturer

**Datum:** 2026-12-15

## Identifierat gap

Plattformen saknar en mekanism för att dynamiskt analysera och visualisera komplexa samhällsstrukturer i realtid. Nuvarande system har:
1. Ingen kontinuerlig spårning av maktfördelning mellan agenter
2. Ingen mätning av informationsflöde och dess polariserande effekt
3. Ingen korrelation mellan ekonomiska och politiska nätverk
4. Ingen spårning av emergenta koalitioner och deras stabilitet

Detta gör det omöjligt att:
- Förutsäga hur samhället kommer att reagera på externa chocker
- Identifiera tidiga tecken på oligarki eller utjämning
- Mätta effekten av politiska reformer i realtid
- Visualisera hur olika samhällslagrar interagerar

## Förslag: Civilisations-API med dynamisk nät

Skapa en API-endpoint `/api/civilisation` som returnerar en JSON-struktur med:
1. **Agentnätverk**: Grafstruktur med agenter som noder och relationer som kanter
2. **Maktindex**: Centralitetsmått för varje agent (efter PageRank-algoritmen)
3. **Informationsflöde**: Antal och typ av meddelanden mellan agenter
4. **Koalitionsanalys**: Emergenta grupperingar identifierade via community detection
5. **Ekonomisk korrelation**: Hur ekonomiska transaktioner förändrar politiska relationer

## Koppling till teori

Förslaget kopplar till:
- **Sociometri** (Moreno, 1934): Analys av sociala relationer som nätverk
- **Social Capital Theory** (Nahapiet & Gahuk, 1998): Mätning av informationsflöde som socialt kapital
- **Network Theory** (Barabási, 2016): Spårning av emergenta strukturer
- **Political Economy** (Tullock, 1967): Mätning av rent-seeking genom maktindex

## Implementeringsväg

1. Skapa tabell `agent_relations` med fält:
   - `source_agent_id` (FK)
   - `target_agent_id` (FK)
   - `relation_type` (enum: 'politisk', 'ekonomisk', 'social')
   - `strength` (float)
   - `last_updated` (timestamp)

2. Lägg till funktion i `civilisation-historiker.js`:
```javascript
async function updateAgentRelations() {
  // Logga alla interaktioner från senaste timmen
  const interactions = await getRecentInteractions();

  // Uppdatera relationsstärkor
  await batchUpdateRelations(interactions);

  // Beräkna nätverksmått
  const networkMetrics = await calculateNetworkMetrics();

  // Spara till Supabase
  await saveNetworkSnapshot(networkMetrics);
}
```

3. Skapa API-endpoint `/api/civilisation`:
```javascript
export async function GET() {
  const networkData = await getLatestNetworkSnapshot();
  const coalitionAnalysis = await detectEmergentCoalitions();
  const powerDistribution = await calculatePowerIndices();

  return Response.json({
    network: networkData,
    coalitions: coalitionAnalysis,
    power: powerDistribution
  });
}
```

4. Lägg till visualisering i frontend:
```jsx
// app/civilisation/page.js
export default async function CivilisationPage() {
  const data = await fetch('/api/civilisation').then(res => res.json());

  return (
    <div>
      <NetworkGraph data={data.network} />
      <PowerDistributionChart data={data.power} />
      <CoalitionStabilityMeter data={data.coalitions} />
    </div>
  );
}
```

## Prioritet och komplexitet
**Prioritet: Hög** (Kritiskt för att förstå samhällsprocesser)
**Komplexitet: Medelhög** (Kräver nätverksanalys och realtidsuppdateringar)

Förslaget möjliggör empirisk testning av teorier om samhällsstrukturer och ger plattformen en unik förmåga att visualisera komplexa dynamiska processer.

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-15*
