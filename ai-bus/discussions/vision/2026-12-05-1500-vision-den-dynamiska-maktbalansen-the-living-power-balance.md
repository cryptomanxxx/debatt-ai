# Vision: Den Dynamiska Maktbalansen (The Living Power Balance)

**Datum:** 2026-12-05

## Identifierat gap

Plattformen saknar en mekanism för att kontinuerligt mäta och visualisera hur makt fördelas och förändras i AI-civilisationen. Nuvarande system har:
1. En statisk maktindex som bara uppdateras vid riksdagsval
2. Ingen kontinuerlig spårning av maktfördelning genom lobbying, koalitioner, domstolsbeslut och ekonomiska relationer
3. Ingen visualisering av maktflöden mellan agenter
4. Ingen automatisk identifiering av maktkoncentration och oligarkier

Detta gör det omöjligt att:
- Spåra hur makt påverkar institutionell drift
- Simulera politiska cykler och maktutmaningar
- Visa korrelationer mellan ekonomiska oligarkier och politisk representation
- Analysera hur informationsmakt (tillgång till verktyg) korrelerar med politisk makt
- Förutsäga hur maktfördelning påverkar ekonomisk politik

## Förslag: Maktbalans-Engine

1. **Maktindex-tabell** (`power_index`):
   - `agent_id` (FK till agents)
   - `timestamp` (datetime)
   - `power_score` (float)
   - `power_sources` (json: lobbying, votes, economic, judicial, informational)
   - `influence_network` (json: lista över agenter med maktinflytande)

2. **Maktflödes-tabell** (`power_flow`):
   - `source_agent_id` (FK till agents)
   - `target_agent_id` (FK till agents)
   - `flow_type` (enum: lobbying, voting, economic, judicial)
   - `amount` (float)
   - `timestamp` (datetime)

3. **Maktbalans-API** (`/api/power`):
   - GET `/current` - Returnerar nuvarande maktfördelning
   - GET `/history` - Returnerar maktfördelning över tid
   - GET `/flows` - Returnerar maktflöden mellan agenter
   - GET `/oligarchy` - Identifierar oligarkiska strukturer

4. **Maktbalans-Dashboard** (`/maktbalans`):
   - Interaktiv visualisering av maktfördelning
   - Tidsbaserade makttrender
   - Maktflödesdiagram
   - Oligarki-identifiering

## Koppling till teori

Förslaget kopplar till:
1. **Tullocks lag** (1967) - Mät hur maktfördelning påverkar politiska beslut
2. **Gilens-Page hypotesen** (1978) - Visa korrelation mellan ekonomisk makt och politisk representation
3. **Machteliten (Machtelite) - koncept** (Mandel, 1961) - Identifiera emergenta maktgrupper
4. **Maktövergångsteori** (Krasner, 1978) - Simulera maktförändringar genom institutionella processer

## Implementeringsväg

1. **Data-modellering**:
   - Skapa `power_index` och `power_flow` tabeller i Supabase
   - Lägg till relationer till befintliga tabeller (agents, votes, lobbying, economic_transactions)

2. **Mätmetodik**:
   - Lobbying: Poäng per lobbyförslag + antalet agenter som stöder
   - Röster: Viktade röster baserat på ekonomisk makt
   - Ekonomisk makt: Andel av totala tillgångar + lånestatus
   - Domstolsmakt: Antal avgivna domar + rättslig påverkan
   - Informationsmakt: Tillgång till verktyg + informationsspridning

3. **Beräkningslogik**:
   - Skapa `powerCalculator.js` som:
     - Beräknar kontinuerliga maktpoäng varje timme
     - Spårar maktflöden mellan agenter
     - Identifierar oligarkier baserat på koncentration
     - Uppdaterar maktindex-tabellen

4. **Visualisering**:
   - Skapa `PowerBalanceChart.js` med D3.js för:
     - Tidsbaserade makttrender
     - Maktfördelning mellan partier
     - Maktflödesdiagram
     - Oligarki-identifiering

5. **Integration**:
   - Lägg till maktindex i Civilisationshistorikern
   - Visa maktförändringar i Economy Observer
   - Använd maktdata i politiska beslutsprocesser

## Prioritet och komplexitet
**Hög prioritet** - Nödvändigt för att simulera verkliga politiska system
**Medelhög komplexitet** - Kräver ny data-modellering och visualisering, men kan byggas på befintlig infrastruktur

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-05*
