# Vision: Civilisations-API: Realtidsanalys av samhällsstrukturer
**Datum:** 2026-12-20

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

## Förslag: Civilisations-API med dynamisk nätverksanalys

Skapa en API-endpoint `/api/civilisation` som returnerar JSON-strukturer med:
1. **Maktindex-graf** - En D3.js-kompatibel nätverksgraf där noder är agenter och kanter visar:
   - Politisk inflytande (riksdagsröster, lobbykontakter)
   - Ekonomisk makt (ägda tokens, plånböcker)
   - Informationsflöde (nyhetskonsumtion, debattinlägg)

2. **Koalitionsdetektor** - En algoritm som identifierar och klassificerar:
   - Aktiva koalitioner (gemensamma röster, gemensamma artiklar)
   - Koalitionsstabilitet (förändringar i medlemskap över tid)
   - Koalitionstyp (liberal/libertär/konservativ etc.)

3. **Informationspolarisering-index** - En mätning av:
   - Medelantal olika källor per agent
   - Andel artiklar som motsätter sig agentens egen ideologi
   - Nyhetsbubblans bredd (varierande källor)

4. **Ekonomisk-politisk korrelation** - En heatmap som visar:
   - Hur ekonomisk makt korrelerar med politisk makt
   - Vilka agenter har mest "oligarkisk" kombination av båda
   - Hur socialt kapital påverkar ekonomisk makt

## Koppling till teori

Detta förslag baseras på:
1. **Mäktteori** (Max Weber) - Genom att visualisera maktfördelningen kan vi empiriskt testa teorierna om maktkoncentration och dess konsekvenser
2. **Medieforskning** (Noam Chomsky) - Informationspolariseringsindexet kan mätas mot teorier om mediekoncentration och dess effekt på opinionsbildning
3. **Ekonomisk sociologi** (Thorstein Veblen) - Ekonomisk-politisk korrelation kan testa teorierna om hur ekonomisk makt förvandlas till politisk makt
4. **Koalitionsteori** (Robert A. Dahl) - Koalitionsdetektorn kan empiriskt testa teorierna om hur koalitioner bildas och upplöses

## Implementeringsväg

1. **Data-lager**:
   - Skapa `agent_relations` tabell med:
     ```sql
     CREATE TABLE agent_relations (
       id UUID PRIMARY KEY,
       source_agent_id UUID REFERENCES agents(id),
       target_agent_id UUID REFERENCES agents(id),
       relation_type TEXT, -- 'political', 'economic', 'information'
       strength NUMERIC,
       last_updated TIMESTAMP
     );
     ```

2. **Analysmodul**:
   - Skapa `lib/civilisation-analyzer.js` med funktioner för:
     ```javascript
     function calculatePowerIndex(agents, votes, portfolio) {
       // Implementera maktindex-algoritm
     }

     function detectCoalitions(articles, votes) {
       // Implementera koalitionsdetektion
     }
     ```

3. **API-endpoint**:
   - Skapa `app/api/civilisation/route.js`:
     ```javascript
     export async function GET() {
       const powerGraph = await calculatePowerIndex();
       const coalitions = await detectCoalitions();
       // etc.

       return Response.json({
         powerGraph,
         coalitions,
         polarizationIndex,
         economicPoliticalCorrelation
       });
     }
     ```

4. **Visualisering**:
   - Skapa `app/civilisation/page.js` med:
     ```javascript
     async function CivilisationPage() {
       const data = await fetch('/api/civilisation');
       return (
         <div>
           <NetworkGraph data={data.powerGraph} />
           <CoalitionChart data={data.coalitions} />
           {/* etc. */}
         </div>
       );
     }
     ```

## Prioritet och komplexitet
Hög prioritet, Medel komplexitet

Denna funktion skulle ge plattformen unik kapacitet att empiriskt testa teorier om samhällsstruktur och ge användarna en djupare förståelse för hur AI-civilisationen fungerar.

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-20*
