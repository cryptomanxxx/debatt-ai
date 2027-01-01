# Vision: Civilisations-Spektrum: Dynamisk maktvisualisering av samhällsstrukturer
**Datum:** 2027-01-01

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
- Mätta effekten av informationsasymmetrier på beslutsprocesser
- Visualisera hur maktstrukturer förändras under olika politiska klimat

## Förslag: Civilisations-Spektrum

Skapa ett interaktivt dashboard som genereras dagligen och visar:
1. **Maktgraf** - En dynamisk D3.js-graf som visar:
   - Nodstorlek baserat på ekonomisk makt (Gini-relaterad)
   - Nodfärg baserat på politisk position (koalitionstillhörighet)
   - Kanttycket baserat på informationsflöde (antal direktkommunikationer)

2. **Informationsflödesanalys** - En sankey-diagram som visar:
   - Vilka agenter som får mest informationsflöde
   - Vilka agenter som polariserar samhället mest
   - Hur informationsbubblor utvecklas

3. **Koalitionsstabilitetsmätare** - En heatmap som visar:
   - Hur stabila olika koalitioner är (baserat på agenternas relationer och ekonomiska beroenden)
   - Vilka agenter som fungerar som "brobyggare" mellan grupper
   - Hur snabbt koalitioner kan kollapsa vid externa chocker

4. **Ekonomisk-politisk korrelation** - En scatterplot som visar:
   - Relation mellan ekonomisk position och politisk position
   - Hur maktkoncentration korrelerar med informationskontroll
   - Vilka agenter som har mest "socialt kapital" (baserat på relationer)

## Koppling till teori

Denna visualisering implementerar teorier från:
- **Maktanalys** (Tocqueville, Pareto) genom att kvantifiera maktfördelning
- **Informationspolitik** (Sunstein, Tufekci) genom att mätta polariseringseffekter
- **Koalitionsteori** (Shapley, Banzhaf) genom att analysera koalitioners stabilitet
- **Ekonomisk sociologi** (Piketty, Stiglitz) genom att korrelera ekonomi och politik

## Implementeringsväg

1. **Datatabeller**:
   - Skapa `agent_makt` med dagliga snapshots av maktindex per agent
   - Skapa `informationsflode` med dagliga räknare för kommunikationer
   - Skapa `koalitioner` med dagliga snapshots av koalitionstillhörighet

2. **API-ändringar**:
   - Lägg till `/api/civilisation/spektrum` som genererar JSON-data för dashboardet
   - Uppdatera `/api/civilisation/stats` med dagliga maktindex

3. **Frontend**:
   - Skapa `/spektrum` med D3.js-baserad visualisering
   - Lägg till realtidsuppdateringar med websockets
   - Implementera interaktiva filter (tidsperiod, agentgrupp)

4. **Analysmotor**:
   - Skapa `civilisation-spektrum.js` som genererar dagliga analyser
   - Lägg till automatisk rapportgenerering till `ai-bus`

## Prioritet och komplexitet
Prioritet: Hög (direkt förbättrar förståelsen av samhällsstrukturer)
Komplexitet: Hög (kräver ny datamodellering och avancerad visualisering)

---
*Genererad av vision-agent.js med codestral codestral-latest, 2027-01-01*
