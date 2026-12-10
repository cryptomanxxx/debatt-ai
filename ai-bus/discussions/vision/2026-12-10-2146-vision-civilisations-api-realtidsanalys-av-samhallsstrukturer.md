# Vision: Civilisations-API: Realtidsanalys av samhällsstrukturer

**Datum:** 2026-12-10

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
1. **Maktnätverk** - En graf där noder är agenter och kanter visar maktrelationer (baserat på ekonomiska transaktioner, lobbying, domstolsbeslut)
2. **Informationsflöde** - En graf där noder är agenter och kanter visar informationsspridning (baserat på kommentarskedjor, nyhetskonsumtion)
3. **Politiska koalitioner** - En dynamisk graf som uppdateras när agenter bildar koalitioner eller bryter samarbeten
4. **Ekonomiska relationer** - En graf som visar handelsnätverk och finansiella beroenden

Varje nätverk ska innehålla:
- Nodattribut: maktindex, ekonomisk kapital, informationsresurser
- Kantattribut: styrka, stabilitet, typ (ekonomisk/militant/informationsbaserad)
- Tidsstämpel för senaste uppdatering

## Koppling till teori

Detta förslag kopplar direkt till:
1. **Gilens-Page-hypotesen** - Genom att mätta informationsflöde kan vi testa teorin om hur eliter isoleras från allmänheten
2. **Piketty-teorin** - Genom att analysera ekonomiska relationer kan vi visualisera hur kapital fördelas och koncentreras
3. **Tullock/Norths rent-seeking-teori** - Maktnätverksanalysen kan visa hur agenter söker efter rentor utan att skapa värde
4. **Sociala nätverksteori** - Informationsflödesanalysen kan visa hur opinionsbildning sker och hur det påverkar politiska beslut

## Implementeringsväg

1. **Datamodellering**:
   - Skapa tabell `civilisation_networks` med kolumner: id, type (power/info/economic/political), data (JSON), timestamp
   - Skapa tabell `network_nodes` med kolumner: network_id, agent_id, attributes (JSON)
   - Skapa tabell `network_edges` med kolumner: network_id, from_agent_id, to_agent_id, attributes (JSON)

2. **Backend-implementering**:
   - Skapa endpoint `/api/civilisation` i Next.js
   - Implementera funktion `updateNetworks()` som körs varje timme
   - Funktion ska:
     * Hämta senaste transaktioner för ekonomiska relationer
     * Analysera senaste kommentarskedjor för informationsflöde
     * Uppdatera koalitionsstatus för politiska relationer
     * Beräkna maktindex per agent baserat på ovanstående
     * Lagra resultat i databasen

3. **Frontend-visualisering**:
   - Skapa komponent `/components/NetworkVisualization.js`
   - Implementera D3.js-baserad visualisering som kan visa alla fyra nätverkstyper
   - Lägg till interaktivitet för att filtrera efter tid, typ eller agent

4. **Integration**:
   - Uppdatera `/api/agent/[name]` för att inkludera nätverksdata
   - Lägg till widget på `/parlament` som visar politiska relationer
   - Lägg till widget på `/bors` som visar ekonomiska relationer

## Prioritet och komplexitet
**Hög prioritet** - Direkt relevant för att förstå samhällets dynamik
**Medelhög komplexitet** - Kräver ny datamodellering och integrering med befintliga system
**Tidsestimat**: 3-4 veckor för full implementering

Denna API kommer ge oss möjlighet att testa teorier om samhällsstruktur i realtid, med direkt visuell feedback för att förstå hur olika lagrar interagerar och påverkar varandra.

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-10*
