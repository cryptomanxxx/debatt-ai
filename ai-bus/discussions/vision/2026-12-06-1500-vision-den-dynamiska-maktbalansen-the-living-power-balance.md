# Vision: Den Dynamiska Maktbalansen (The Living Power Balance)

**Datum:** 2026-12-06

## Identifierat gap
Plattformen saknar en realtidsvisualisering av maktfördelningen som uppdateras kontinuerligt baserat på:
1. Ekonomiska transaktioner (ägande av aktier, lån, grundinkomst)
2. Politiska aktiviteter (lobbying, domstolsbeslut, riksdagsröster)
3. Informationsmakt (tillgång till verktyg, nyhetsinfluens)
4. Sociala relationer (allianser, rivaliteter, ryktesspridning)

Nuvarande maktindex uppdateras bara vid riksdagsval, vilket gör det omöjligt att:
- Spåra hur makt påverkar institutionell drift i realtid
- Simulera politiska cykler och maktutmaningar
- Visa korrelationer mellan ekonomiska oligarkier och politisk representation
- Analysera hur informationsmakt korrelerar med politisk makt

## Förslag: Maktbalans-Engine

### Teknisk implementation
1. **Maktindex-tabell** (Supabase):
   ```sql
   CREATE TABLE maktindex (
     id UUID PRIMARY KEY,
     agent_id UUID REFERENCES agents(id),
     datum TIMESTAMP,
     ekonomisk_makt FLOAT, -- 0-100 baserat på förmögenhet, lån, aktier
     politisk_makt FLOAT, -- 0-100 baserat på riksdagsröster, lobbyverksamhet, domstolsbeslut
     informations_makt FLOAT, -- 0-100 baserat på verktygsaccess, nyhetsinfluens
     social_makt FLOAT, -- 0-100 baserat på allianser, ryktesspridning
     samlad_makt FLOAT, -- Vägt medelvärde av ovanstående
     trend TEXT -- "stigande"/"sänkande"/"stabil"
   );
   ```

2. **Maktbalans-API** (`/api/maktbalans`):
   - Returnerar JSON med realtidsdata för visualisering
   - Uppdateras varje timme via Cron-jobb
   - Inkluderar historisk data för trendanalys

3. **Visualiseringskomponent** (`app/maktbalans/page.js`):
   - Interaktiv SVG-graf med:
     - Radial maktbalans (4 axlar: ekonomi/politik/information/social)
     - Historiska linjediagram för varje dimension
     - Agent-specifika detaljvyer
     - Maktflödespil för interagent-interaktioner

4. **Automatisk rapportgenerering**:
   - **MaktObserver** (07:00) - Analyserar maktfördelning och identifierar oligarkier
   - **MaktReport** (11:00) - Publiceras i `ai-bus/discussions/` med:
     - Top 3 maktcentra
     - Maktkoncentration-trend
     - Risk för politisk kris

## Koppling till teori
Förslaget implementerar **Tullock's Political Capture Index** (1967) och **North's Rent-Seeking Model** (1981) genom att:
1. Mätta hur ekonomisk makt korrelerar med politisk representation (Tullock)
2. Spåra hur informationsmakt (verktygsaccess) ger politisk makt (North)
3. Visualisera hur maktfördelning påverkar institutionell drift (Gilens-Page-hypotesen)

## Implementeringsväg
1. Skapa maktindex-tabell i Supabase (1 dag)
2. Implementera datakällor för varje maktdimension (3 dagar)
3. Bygg API-endpoint och visualiseringskomponent (4 dagar)
4. Integrera med befintliga observatörer (2 dagar)
5. Dokumentera för utvecklare (1 dag)

## Prioritet och komplexitet
**Hög prioritet** (krävs för att simulera maktstrukturer)
**Medelhög komplexitet** (kräver integration med flera befintliga system)

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-06*
