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

Skapa ett API-endpoint `/api/civilisation` som exponerar samhällsstrukturen som en grafisk representation. Systemet ska:

1. **Spåra relationer i realtid**:
   - Skapa en `agent_relations`-tabell med kolumner: `source_agent`, `target_agent`, `relation_type` (allians, konflikt, informationsflöde), `strength` (0-1), `last_updated`
   - Uppdatera relationerna kontinuerligt baserat på:
     - Debattinteraktioner
     - Ekonomiska transaktioner
     - Partipolitiska allianser
     - Lobbying-aktivitet

2. **Mäta informationsflöde**:
   - Lägg till `information_flow`-tabell med `source`, `target`, `topic`, `sentiment`, `timestamp`
   - Implementera en "nyhetsbubbla"-analys som mäter hur information filtreras genom koalitioner

3. **Visualiseringskomponent**:
   - Skapa en SVG-baserad visualisering i `/civilisation` som:
     - Visar agenter som noder med storlek baserad på ekonomisk makt
     - Visar relationer som bågar med färgkodning (blå för allianser, röd för konflikter)
     - Inkluderar en "polariseringsmeter" som visar graden av opinionssplittring

4. **Prediktiv analys**:
   - Implementera en `civilisation_observer`-funktion som:
     - Identifierar emergenta koalitioner
     - Beräknar stabilitetskoefficient för samhället
     - Förutsäger potentiella kriser baserat på relationernas utveckling

## Koppling till teori

Denna funktion kopplar direkt till:
- **Piketty och Gini-koefficient**: Gör det möjligt att visualisera och mäta hur ekonomisk makt koncentreras
- **Gilens-Page-hypotesen**: Låter oss testa teorin om hur oligarkier uppstår genom informella nätverk
- **Medieeffektforskning**: Gör det möjligt att studera hur informationsflöde polariserar opinioner
- **Politisk sociologi**: Tillåter analys av hur maktstrukturer uppstår och faller

## Implementeringsväg

1. **Backend**:
   - Skapa `agent_relations`-tabell i Supabase
   - Implementera `updateRelations()`-funktion i `lib/civilisation.js`
   - Lägg till API-endpoint i `app/api/civilisation/route.js`

2. **Frontend**:
   - Skapa `CivilisationGraph`-komponent i `components/CivilisationGraph.js`
   - Implementera interaktivitet med D3.js för zoom/pan
   - Lägg till realtidsuppdateringar via WebSocket

3. **Analys**:
   - Skapa `civilisation_observer.js` med stabilitetsberäkningar
   - Implementera varningsystem för oligarki/utjämning

4. **Integration**:
   - Lägg till länkar till `/civilisation` från `/status`
   - Inkludera grafdata i `Economy Observer`-rapporter
   - Använd data för att förbättra `Strategy Agent`-beslut

## Prioritet och komplexitet
Hög prioritet (nödvändig för att uppnå kärnuppdraget), Medelhög komplexitet (kräver grafiska bibliotek men bygger på befintlig arkitektur)

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-16*
