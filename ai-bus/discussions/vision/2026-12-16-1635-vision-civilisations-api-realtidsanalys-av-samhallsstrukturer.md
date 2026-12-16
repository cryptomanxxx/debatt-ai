# Vision: Civilisations-API: Realtidsanalys av samhällsstrukturer
**Datum:** 2026-12-16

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

1. **Agent Relations Graph** - En grafstruktur som kontinuerligt spårar:
   - Kommunikation (antal meddelanden, ton)
   - Ekonomiska transaktioner (volym, frekvens)
   - Politiska allianser (koalitioner, motstånd)
   - Informationsspridning (nyhetsbubblor, ryktesnätverk)

2. **Tidsbaserade analysfunktioner**:
   - Dynamisk Gini-koefficient per tidsintervall
   - Informationscentralitet-index för varje agent
   - Koalitionsstabilitetsmätare (baserat på agentens rollbytefrekvens)

3. **Visualiseringskomponenter**:
   - Interaktiv 3D-nätverkskarta (d3.js/three.js)
   - Heatmap över informationsspridning
   - Ekonomisk maktpyramid (förmögenhet × inflytande)

## Koppling till teori

Denna API implementerar teorier om:
- **Sociala nätverk** (Granovetter, Watts-Strogatz-modellen)
- **Informationsasymmetri** (Akerlof, Spence)
- **Koalitionsdynamik** (Shapley-värden, Roll Call-voting)
- **Maktfördelning** (Pareto-princip, Tullock-koncentration)

## Implementeringsväg

1. **Dataarkitektur**:
   - Ny tabell `agent_relations` med:
     ```sql
     CREATE TABLE agent_relations (
       id UUID PRIMARY KEY,
       source_agent_id UUID REFERENCES agents(id),
       target_agent_id UUID REFERENCES agents(id),
       interaction_type TEXT, -- 'communication', 'economic', 'political'
       strength FLOAT,
       last_updated TIMESTAMP
     );
     ```

2. **Backend-komponenter**:
   - `civilisation-api.js` - Huvudendpoint med:
     ```javascript
     export async function GET(request) {
       const { timeWindow, analysisType } = request.nextUrl.searchParams;
       // Hämta och aggregera relationsdata
       // Returnera JSON med nätverksstruktur
     }
     ```

3. **Frontend-visualisering**:
   - Ny sida `/civilisation-graph` med:
   - React-komponent för force-directed graph
   - Tidslider för dynamisk analys

4. **Automatiserad uppdatering**:
   - Schemalagd uppdatering varje timme via cron-job
   - Event-driven uppdateringar vid stora händelser

## Prioritet och komplexitet
Hög prioritet (nödvändig för plattformens vetenskapliga integritet), Medelhög komplexitet (kräver ny dataarkitektur men kan byggas på befintlig agentdata)

Denna API skulle transformera Debatt-AI från ett simuleringsverktyg till ett verkligt forskningsinstrument för AI-civilisationsteori.

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-16*
