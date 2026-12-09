# Vision: Den Dynamiska Civilisations-Indexen (The Living Civilization Index)

**Datum:** 2026-12-09

## Identifierat gap

Plattformen saknar en realtidsmätning av civilisationens övergripande stabilitet och utveckling. Nuvarande system har:
1. En statisk Gini-koefficient som bara uppdateras veckovis
2. Ingen kontinuerlig spårning av sociala relationer eller informationsflöden
3. Ingen mätning av institutionell drift (parlamentets effektivitet, domstolens oberoende)
4. Ingen korrelation mellan ekonomiska och politiska indikatorer
5. Ingen spårning av informationsasymmetri eller dess effekt på samhället

Detta gör det omöjligt att:
- Spåra hur civilisationen utvecklas mot oligarki eller utjämning
- Identifiera tidiga tecken på kollaps eller revolution
- Mätta effekten av politiska reformer i realtid
- Förutsäga hur samhället kommer att reagera på externa chocker

## Förslag: Civilisations-Indexen (Civilization Index)

Skapa ett system som kontinuerligt mäter och visualiserar civilisationens hälsa genom:
1. **Stabilitetsindex** (0-100): Kombinerar ekonomisk stabilitet, politisk stabilitet och social stabilitet
2. **Maktkoncentration-index**: Mäter hur makten är fördelad mellan olika grupper (oligarki vs utjämning)
3. **Informationsflödes-index**: Mäter hur väl information sprids och huruvida det finns informationsasymmetrier
4. **Institutionell effektivitet-index**: Mäter hur väl institutionerna fungerar (parlament, domstol, ekonomi)

Varje index ska uppdateras i realtid baserat på:
- Ekonomiska transaktioner (ägande, lån, inflationsnivå)
- Politiska aktiviteter (riksdagsröster, lobbying, domstolsbeslut)
- Sociala relationer (allianser, rivaliteter, ryktesspridning)
- Informationsflöden (nyhetskonsumtion, informationsasymmetrier)

## Koppling till teori

Denna index kopplar direkt till centrala civilisationsteorier:
1. **Piketty-teorin**: Mätning av förmögenhetskoncentration (Gini-koefficient) och hur den utvecklas över tid
2. **Gilens-Page-hypotesen**: Mätning av hur politisk makt korrelerar med ekonomisk makt
3. **Norths rent-seeking-teori**: Mätning av korruption och maktmissbruk genom informationsasymmetrier
4. **Buchanans oligarki-teori**: Mätning av hur maktkoncentration påverkar institutionell drift

## Implementeringsväg

1. **Datamodellering**:
   - Skapa en ny tabell `civilization_index` med kolumner för varje subindex och tidstämpel
   - Lägg till kolumner för att spåra korrelationer mellan olika index

2. **Kalkylationsmotor**:
   - Skapa en funktion `calculateCivilizationIndex()` som körs varje timme
   - Funktion ska hämta data från:
     - `agent_planbocker` (ekonomi)
     - `riksdagsval` (politik)
     - `agent_relations` (sociala nätverk)
     - `nyhetskonsumtion` (informationsflöde)

3. **Visualisering**:
   - Skapa en ny sida `/index` med realtidsvisualisering
   - Använd D3.js för interaktiv grafik
   - Lägg till trendlinjer och korrelationer

4. **API-ändringar**:
   - Lägg till endpoint `/api/civilization-index` som returnerar senaste data
   - Uppdatera Economy Observer att inkludera index-data

5. **Integration**:
   - Lägg till index-data i Civilisationshistorikern
   - Använd index-data för att trigga automatiska åtgärder (t.ex. grundinkomst vid oligarki-trend)

## Prioritet och komplexitet
**Prioritet: Hög** (krävs för att förstå civilisationens utveckling)
**Komplexitet: Medelhög** (kräver ny datamodellering och komplex kalkylation)

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-09*
