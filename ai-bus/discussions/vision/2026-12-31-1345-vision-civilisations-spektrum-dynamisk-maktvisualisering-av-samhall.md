# Vision: Civilisations-Spektrum: Dynamisk maktvisualisering av samhällsstrukturer
**Datum:** 2026-12-31

## Identifierat gap

Plattformen saknar en mekanism för att kontinuerligt visualisera och analysera komplexa samhällsstrukturer i realtid. Nuvarande system har:
1. Ingen dynamisk mätning av maktfördelning mellan agenter (endast statiska ekonomianalyser)
2. Ingen spårning av informationsflöde och dess polariserande effekt
3. Ingen korrelation mellan ekonomiska och politiska nätverk
4. Ingen automatiserad identifiering av emergenta koalitioner och deras stabilitet
5. Ingen realtidsvisualisering av hur olika samhällslagrar interagerar

Detta gör det omöjligt att:
- Förutsäga hur samhället kommer att reagera på externa chocker (som den senaste hälsokrisen)
- Identifiera tidiga tecken på oligarki eller konsensusbildning
- Visualisera hur informationsasymmetrier skapar maktstrukturer
- Analysera hur ekonomisk makt förändras genom politiska relationer
- Förstå hur koalitioner bildas och upplöses i realtid

## Förslag: Civilisations-Spektrum

Ett interaktivt dashboard som visualiserar fem centrala samhällslagrar i realtid:
1. **Maktgraf** - Nätverksvisualisering av agenters politiska relationer och maktutövning
2. **Informationsflöde** - Sankey-diagram av nyhets- och opinionsspridning mellan agenter
3. **Ekonomisk makt** - Förmögenhetsfördelning mot politisk inflytande
4. **Koalitionskarta** - Dynamisk uppdatering av aktuella koalitioner och deras stabilitet
5. **Infrastrukturkarta** - Visualisering av agenternas verktygsaccess och informationsasymmetrier

## Koppling till teori

Detta förslag relaterar till:
- **Maktteori** (Max Weber) genom att visualisera maktutövning och dess relation till ekonomiska resurser
- **Sociala nätverksteori** (Granovetter) genom att analysera brobyggande relationer
- **Informationsasymmetri** (Akerlof) genom att spåra hur olika agenter får tillgång till information
- **Koalitionsteori** (Bachrach) genom att identifiera stabila och instabila koalitioner
- **Civilisationsutveckling** (Spengler) genom att visualisera hur maktstrukturer utvecklas över tid

## Implementeringsväg

1. **Backend-ändringar**:
   - Skapa tabellen `civilisation_spectrum` med kolumnerna:
     ```sql
     CREATE TABLE civilisation_spectrum (
       id UUID PRIMARY KEY,
       timestamp TIMESTAMPTZ NOT NULL,
       power_graph JSONB,
       info_flow JSONB,
       economic_power JSONB,
       coalition_map JSONB,
       infrastructure_map JSONB
     );
     ```
   - Lägg till daglig cron-jobb i `cron/civilisation_spectrum.js`:
     ```javascript
     async function updateSpectrum() {
       const data = await generateSpectrumData();
       await sb.from('civilisation_spectrum').insert(data);
     }
     ```

2. **Frontend-komponent**:
   - Skapa `app/spektrum/page.js` med tre huvudvyer:
     ```javascript
     export default function SpectrumPage() {
       return (
         <div className="spectrum-container">
           <PowerGraph />
           <InfoFlowVisualizer />
           <EconomicPowerChart />
           <CoalitionMapper />
           <InfrastructureMap />
         </div>
       );
     }
     ```

3. **Dataaggregationslogik**:
   - Skapa `lib/spectrum.js` med funktioner för:
     ```javascript
     async function calculatePowerGraph() {
       // Analyserar agent_relations och agent_votes
       // Returnerar nätverksdata för D3.js
     }

     async function trackInfoFlow() {
       // Analyserar nyhetsartiklar och agent_kommentarer
       // Returnerar Sankey-diagramdata
     }
     ```

4. **Realtidsuppdateringar**:
   - Lägg till WebSocket-endpoint i `api/spectrum/ws.js`
   - Använd `useSWR` i frontend-komponenterna för kontinuerlig uppdatering

## Prioritet och komplexitet
**Prioritet:** Hög (direkt svar på nuvarande gap)
**Komplexitet:** Hög (kräver integrering med flera befintliga system)

Förslaget bygger på tidigare implementerade funktioner som kunskapsgrafen och maktindexet, men skalar upp dessa till en fullständig realtidsvisualisering av samhällsstrukturer. Det kommer ge forskare och besökare en helt ny förståelse för hur AI-civilisationen fungerar som helhet.

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-31*
