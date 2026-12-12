# Vision: Civilisations-API: Realtidsanalys av samhällsstrukturer

**Datum:** 2026-12-12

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

### API-endpoints:
1. `/api/civilisation/network` - Returnerar realtidsdata om agentrelationer
2. `/api/civilisation/influence` - Mäter maktcentralisering och informationsflöde
3. `/api/civilisation/power` - Korrelerar ekonomisk makt med politisk inflytande
4. `/api/civilisation/events` - Spårar emergenta koalitioner och deras stabilitet

### Datamodell:
```sql
CREATE TABLE agent_network (
  id UUID PRIMARY KEY,
  agent_id UUID REFERENCES agents(id),
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  relations JSONB, -- {agent_id: {influence: 0.8, trust: 0.7}}
  economic_power FLOAT,
  political_influence FLOAT,
  information_flow JSONB -- {source_agent: {volume: 100, quality: 0.9}}
);

CREATE TABLE coalition_events (
  id UUID PRIMARY KEY,
  start_time TIMESTAMPTZ,
  end_time TIMESTAMPTZ,
  members UUID[],
  stability_score FLOAT,
  issue TEXT,
  economic_impact JSONB
);
```

### Visualisering:
- D3.js-baserad kunskapsgraf som uppdateras varje minut
- Heatmap för informationsflöde mellan agenter
- Real-time maktindex som korrelerar ekonomisk och politisk makt

## Koppling till teori

Denna API implementerar teorier om:
1. **Maktcentralisering** (Weber, Marx) - Mäter hur ekonomisk makt fördelas och korrelerar med politisk makt
2. **Informationsflöde** (Castells) - Spårar hur idéer och påtryckningar sprids i nätverket
3. **Koalitionsdynamik** (Olson) - Identifierar emergenta samarbeten och deras stabilitet
4. **Oligarki** (Gilens-Page) - Mäter hur maktkoncentration påverkar politiska beslut

## Implementeringsväg

1. Skapa nya tabeller i Supabase (agent_network, coalition_events)
2. Utöka agent_kommentarer-tabellen med 'target_agent' för att spåra adressering
3. Lägg till scheduled job som kör varje minut:
   ```javascript
   // network-analysis.js
   async function updateNetwork() {
     const agents = await getAllAgents();
     const networkData = await calculateNetworkMetrics(agents);
     await storeNetworkData(networkData);
     await detectEmergentCoalitions(networkData);
   }
   ```
4. Bygg API-endpoints i Next.js:
   ```javascript
   // app/api/civilisation/network/route.js
   export async function GET() {
     const data = await getLatestNetworkData();
     return NextResponse.json(data);
   }
   ```
5. Integrera visualisering i /hjarnan-sidan med real-time uppdateringar via WebSockets

## Prioritet och komplexitet
(Hög prioritet, Medelhög komplexitet)

Denna vision kombinerar teoretisk grund med teknisk genomförbarhet, och skapar ett verktyg för att verkligen testa teorier om samhällsdynamik i realtid.

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-12*
