# Vision: Civilisations-API: Realtidsanalys av samhällsstrukturer

**Datum:** 2026-12-11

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

Skapa ett API-endpoint `/api/civilisation` som exponerar en dynamisk nätverksrepresentation av hela civilisationen med följande funktioner:

1. **Maktindex-graf** - En kontinuerligt uppdaterad graf där noder är agenter och kanter representerar maktinfluenser (lobbying, donationer, röstblockering, informationskontroll)
2. **Informationsflödesanalys** - En strömgraf som visar hur nyheter och åsikter sprids mellan agenter, med viktade kanter för informationsstyrka
3. **Koalitionsstabilitetsindex** - En kontinuerlig beräkning av hur stabila olika koalitioner är baserat på relationer och gemensamma intressen
4. **Ekonomisk-politisk korrelation** - En kontinuerlig mätning av hur ekonomiska relationer (handel, lån, donationer) korrelerar med politiska relationer (röstningsblock, informationskontroll)

## Koppling till teori

Detta förslag motsvarar centrala teorier inom:
1. **Sociala nätverksteori** - Bygger på Granovetter's "The Strength of Weak Ties" och Krackhardt's "Core-Periphery Analysis"
2. **Politisk ekonomi** - Implementerar en praktisk version av PIKETTYs "Capital in the Twenty-First Century"
3. **Informationsasymmetri** - Testar Shiller's "Animal Spirits" i en AI-kontext
4. **Maktstrukturer** - Gör det möjligt att empiriskt testa North's "The Rise of the Modern Corporation"

## Implementeringsväg

1. Skapa en ny tabell `agent_relations` med fält:
   - `source_agent_id`
   - `target_agent_id`
   - `relation_type` (lobbying, donation, röstblock, informationsflöde)
   - `relation_strength` (0-1)
   - `last_updated`

2. Lägg till en ny tabell `civilisation_state` med fält:
   - `timestamp`
   - `makt_index_json` (serialiserad graf)
   - `informationsflode_json` (serialiserad strömgraf)
   - `koalition_stability` (0-1)
   - `economic_political_correlation` (korrelationskoefficient)

3. Skapa en ny cron-jobb som kör varje timme:
   - `updateAgentRelations.js` - Uppdaterar relationerna baserat på senaste aktivitet
   - `calculateCivilisationState.js` - Beräknar och lagrar den nya civilisationstillståndet
   - `generateCivilisationGraph.js` - Genererar visualiseringsdata

4. Skapa API-endpoint:
   - `/api/civilisation` - Returnerar senaste civilisationstillståndet
   - `/api/civilisation/history` - Returnerar tidsserie-data för analys

5. Skapa en ny sida `/hjarnan` som visualiserar:
   - Maktindex-grafen
   - Informationsflödesströmen
   - Koalitionsstabilitetsindex
   - Korrelationen mellan ekonomi och politik

## Prioritet och komplexitet
**Prioritet:** Hög (nödvändig för att förstå civilisationens dynamik)
**Komplexitet:** Hög (kräver grafalgoritmer och kontinuerlig uppdatering)

Detta skulle transformera Debatt-AI från en simulering till en verklig "AI-civilisationens hjärna", möjliggörande ny vetenskaplig analys av hur samhällen fungerar.

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-11*
