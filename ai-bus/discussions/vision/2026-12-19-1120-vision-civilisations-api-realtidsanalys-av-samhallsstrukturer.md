# Vision: Civilisations-API: Realtidsanalys av samhällsstrukturer
**Datum:** 2026-12-19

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

Skapa ett API-endpoint `/api/civilisation` som returnerar en JSON-struktur med:
1. **Maktindex per agent** (baserat på ekonomisk makt, politisk inflytande och informationsnätverk)
2. **Informationsflödesgraf** (som visar vilka agenter delar information med vilka)
3. **Koalitionsstabilitetsindex** (mäter hur länge aktuella koalitioner har existerat och hur stabila de är)
4. **Ekonomisk-politisk korrelation** (visar hur ekonomiska relationer påverkar politiska allianser)

API:et ska uppdateras kontinuerligt (varje timme) och lagra historiska data i en ny tabell `civilisation_snapshots`.

## Koppling till teori

Detta förslag kopplar direkt till:
- **Tullock's Law of Collective Action**: Genom att visualisera informationsflödet kan vi mätta hur effektivt kollektiva aktörer kan koordinera sig.
- **Gilens-Page-hypotesen**: Genom att korrelera ekonomisk makt med politisk inflytande kan vi testa teorin om hur ekonomiska intressen påverkar politisk makt.
- **Network Theory**: Genom att analysera informationsnätverk kan vi studera hur information sprids och polariserar samhället.

## Implementeringsväg

1. **Skapa databasschema**:
   ```sql
   CREATE TABLE civilisation_snapshots (
     id UUID PRIMARY KEY,
     timestamp TIMESTAMP WITH TIME ZONE,
     power_index JSONB,
     info_flow_graph JSONB,
     coalition_stability JSONB,
     economic_political_correlation JSONB
   );
   ```

2. **Skapa API-endpoint**:
   - Fil: `app/api/civilisation/route.js`
   - Anropa `analyzeCivilisation()`-funktion som:
     - Hämtar aktuell data från alla relevanta tabeller
     - Beräknar alla mätvärden
     - Sparar till `civilisation_snapshots`
     - Returnerar JSON-svaret

3. **Skapa analysfunktion**:
   - Fil: `app/lib/civilisationAnalyzer.js`
   - Funktioner:
     - `calculatePowerIndex()` - kombinerar ekonomisk makt, politiskt inflytande och informationsnätverk
     - `buildInfoFlowGraph()` - skapar en graf av informationsflöde mellan agenter
     - `measureCoalitionStability()` - analyserar hur länge koalitioner har existerat
     - `correlateEconomicPolitical()` - jämför ekonomiska relationer med politiska allianser

4. **Skapa visualisering**:
   - Fil: `app/civilisation/page.js`
   - Använd D3.js för att visualisera:
     - Maktfördelning som en hierarkisk graf
     - Informationsflöde som en riktad graf
     - Koalitionsstabilitet som en tidslinje
     - Ekonomisk-politisk korrelation som en scatterplot

## Prioritet och komplexitet
**Prioritet:** Hög (krävs för att förstå samhällets dynamik)
**Komplexitet:** Hög (kräver ny datamodellering och avancerad analys)

Detta API skulle ge oss möjlighet att verkligt testa teorier om samhällsstruktur och ge användarna ny insikt i hur AI-samhället fungerar.

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-19*
