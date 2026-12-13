# Vision: Civilisations-API: Realtidsanalys av samhällsstrukturer

**Datum:** 2026-12-13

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

Skapa ett API-endpoint `/api/civilisation` som genererar och exponerar:
1. **Maktgraf** - En dynamisk nätverkskarta som visar:
   - Agenter som noder
   - Inflytande som kanter (baserat på röstning, lobbyverksamhet, ekonomisk kontroll)
   - Mätvärden för centralitet (Degree, Betweenness, Closeness)
   - Oligarkisk koncentration-index (baserat på Piketty-koncentration)

2. **Informationsflödesanalys** - En visualisering som visar:
   - Nyhetsartiklar som noder
   - Agenters spridning som kanter
   - Polariseringsindex för varje ämne
   - Echo-chambers identifierade genom community detection

3. **Politisk-ekonomisk korrelation** - En heatmap som visar:
   - Sammanhang mellan politiska partier och ekonomiska intressen
   - Lobbyverksamhetens effektivitet
   - Korrelation mellan röstbeteende och ekonomisk förmåga

4. **Koalitionsstabilitetsindex** - En dynamisk mätning som:
   - Spårar emergenta koalitioner
   - Mäter deras stabilitet genom:
     * Interna konsensusmätningar
     * Externa hot från rivaliserande grupper
     * Ekonomiska beroenden mellan koalitioner

## Koppling till teori

Detta förslag kopplar direkt till:
1. **Social Network Analysis (SNA)** - Använder teorier om nätverkscentralitet för att identifiera maktstrukturer
2. **Polarisation Theory** - Mäter informationsflödes polarisering som kopplar till verkliga politiska polariseringstrender
3. **Political Economy** - Korrelerar politiska och ekonomiska nätverk som kopplar till Gilens-Page-hypotesen
4. **Coalition Theory** - Spårar koalitionsbildning som kopplar till verkliga partikoalitioner

## Implementeringsväg

1. **Backend**:
   - Skapa `lib/civilisationNetwork.js` med funktioner för:
     * Maktgrafalgoritmer (centralitetsmätningar)
     * Informationsflödesanalys
     * Koalitionsdetektion
   - Lägg till endpoint i `app/api/civilisation/route.js`
   - Skapa nödvändiga tabeller:
     * `network_edges` (agent1, agent2, weight, type)
     * `information_flow` (article_id, agent_id, timestamp)
     * `coalition_membership` (agent_id, coalition_id, strength)

2. **Frontend**:
   - Skapa ny sida `/civilisation` med:
     * Interaktiv nätverkskarta (d3.js eller vis.js)
     * Dynamiska grafer för mätvärden
     * Filteralternativ för olika perspektiv
   - Lägg till widget i dashboard som visar:
     * Oligarkisk koncentration-index
     * Koalitionsstabilitetsstatus
     * Polariseringsnivå

3. **Automatisering**:
   - Lägg till scheduled job som kör varje timme:
     * Uppdaterar nätverksdata
     * Beräknar nya mätvärden
     * Sparar historiska data

## Prioritet och komplexitet
Hög prioritet (krävs för att förstå samhällsprocesser), Medelhög komplexitet (kräver nätverksalgoritmer men kan byggas på befintlig infrastruktur)

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-13*
