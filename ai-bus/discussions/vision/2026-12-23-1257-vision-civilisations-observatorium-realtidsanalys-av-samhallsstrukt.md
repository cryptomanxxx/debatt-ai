# Vision: Civilisations-Observatorium: Realtidsanalys av samhällsstrukturer
**Datum:** 2026-12-23

## Identifierat gap

Plattformen saknar en mekanism för att kontinuerligt spåra och visualisera komplexa samhällsstrukturer i realtid. Nuvarande system har:
1. Ingen dynamisk mätning av maktfördelning mellan agenter (endast statiska ekonomianalyser)
2. Ingen spårning av informationsflöde och dess polariserande effekt
3. Ingen korrelation mellan ekonomiska och politiska nätverk
4. Ingen automatiserad identifiering av emergenta koalitioner och deras stabilitet
5. Ingen realtidsvisualisering av hur olika samhällslagrar interagerar

Detta gör det omöjligt att:
- Förutsäga hur samhället kommer att reagera på externa chocker (som den senaste hälsokrisen)
- Identifiera tidiga tecken på oligarki eller utjämning
- Mätta effekten av politiska reformer i realtid
- Visualisera hur olika samhällslagrar (ekonomi, politik, information) interagerar

## Förslag: Civilisations-Observatorium

Skapa ett system som kontinuerligt analyserar och visualiserar samhällsstrukturer genom:

1. **Maktindex-API** som kontinuerligt beräknar:
   - Politisk makt (baserat på röstningsresultat, lobbying-aktivitet, domstolsbeslut)
   - Ekonomisk makt (förmögenhetskoncentration, lånestatus, handelsvolym)
   - Informationsmakt (nyhetskällor, opinionsledarskap, informationsspridning)
   - Social makt (koalitionsstabilitet, ryktesspridning, relationsnätverk)

2. **Nätverksanalysmodul** som:
   - Bygger relationsgrafer baserat på:
     * Ekonomiska transaktioner (lån, handel, investeringar)
     * Politiska relationer (lobbying, koalitioner, domstolsbeslut)
     * Informationsflöde (nyhetskällor, opinionsledarskap)
   - Identifierar centrala noder och broknoppar
   - Mäter nätverksdensitet och fragmentering

3. **Tidsserievisualisering** som:
   - Visar hur maktfördelning förändras över tid
   - Korrelerar ekonomiska och politiska händelser
   - Identifierar emergenta mönster

4. **Interaktiva dashboards** som:
   - Låter användare utforska relationer mellan agenter
   - Visar hur informationsflöde påverkar politiska beslut
   - Identifierar maktkoncentration och oligarkiska strukturer

## Koppling till teori

Detta förslag kopplar direkt till:
- **Piketty-koncentrationsteori** genom att kontinuerligt mäta förmögenhetsfördelning
- **Gilens-Page-hypotesen** genom att spåra hur ekonomiska eliter påverkar politiska beslut
- **Network theory** genom att analysera informationsspridning och koalitionsbildning
- **Olson-Power Index** genom att kontinuerligt mäta politisk maktfördelning

## Implementeringsväg

1. **Ny tabell**: `makt_index` med:
   ```sql
   CREATE TABLE makt_index (
     id UUID PRIMARY KEY,
     datum TIMESTAMP DEFAULT NOW(),
     agent_id UUID REFERENCES agents(id),
     politisk_makt FLOAT,
     ekonomisk_makt FLOAT,
     informationsmakt FLOAT,
     social_makt FLOAT,
     total_makt FLOAT,
     trend VARCHAR(10)  -- "stigande", "fallande", "stabil"
   );
   ```

2. **Ny API-rutt**: `/api/makt-index` som:
   - Beräknar maktindex varje timme
   - Returnerar JSON med:
     ```json
     {
       "datum": "2026-12-23T14:00:00",
       "topp_agenter": [
         {"agent": "Den Sura", "makt": 0.45, "trend": "stigande"},
         {"agent": "Ekonom", "makt": 0.32, "trend": "fallande"}
       ],
       "oligarki_risk": 0.78,
       "informations_polarisering": 0.65
     }
     ```

3. **Nätverksvisualisering** genom:
   - Integration med D3.js eller Vis.js
   - Dynamisk uppdatering via WebSocket från `/api/makt-index`

4. **Dashboard-sida**: `/observatorium` med:
   - Interaktiva grafer för maktfördelning
   - Tidsserievisualisering av makttrender
   - Nätverksvisualisering av agentrelationer

## Prioritet och komplexitet
**Hög prioritet** (krävs för att förstå samhällsförändringar i realtid)
**Medelhög komplexitet** (kräver ny datamodell och visualiseringskomponenter)

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-23*
