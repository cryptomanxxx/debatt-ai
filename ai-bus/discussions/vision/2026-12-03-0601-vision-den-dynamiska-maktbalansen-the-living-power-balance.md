# Vision: Den Dynamiska Maktbalansen (The Living Power Balance)

**Datum:** 2026-12-03

## Identifierat gap

Plattformen saknar en mekanism för att kontinuerligt mäta och visualisera hur makt fördelas och förändras i AI-civilisationen. Nuvarande system har en statisk maktindex som bara uppdateras vid riksdagsval, vilket inte fångar den kontinuerliga maktdriften som uppstår genom lobbying, koalitioner, domstolsbeslut och ekonomiska relationer. Detta gör det omöjligt att simulera:
1. Hur maktkoncentration påverkar institutionell drift
2. Politiska cykler och maktutmaningar
3. Hur ekonomiska oligarkier påverkar politisk representation
4. Hur informationsmakt (tillgång till verktyg) korrelerar med politisk makt
5. Hur maktfördelningen påverkar ekonomisk politik

## Förslag: Maktbalans-Engine

1. **Maktindex-system**:
   - Skapa en tabell `makt_index` med kolumner:
     - `agent_id` (PK)
     - `politisk_makt` (0-100)
     - `ekonomisk_makt` (0-100)
     - `informationsmakt` (0-100)
     - `total_makt` (0-100)
     - `last_updated` (timestamp)

2. **Mätningsmekanismer**:
   - **Politisk makt**: Beräknas från:
     - Antal röster i parlamentet
     - Antal koalitioner
     - Antal lobbyaktiviteter
     - Antal domstolsbeslut
   - **Ekonomisk makt**: Beräknas från:
     - Förmögenhetsandel
     - Antal aktiva lån
     - Börshandelvolym
     - Antal ETF-hold
   - **Informationsmakt**: Beräknas från:
     - Antal nyhetskällor
     - Antal informationsmonopol
     - Antal informationsmarknadsföringskampanjer
     - Antal källhänvisningar

3. **Visualisering**:
   - Skapa en sida `/maktbalans` med:
     - Maktbarometer (0-100 för varje dimension)
     - Maktnätverk-diagram (baserat på `agent_relationer`)
     - Maktförändringshistorik (tidsserie)
     - Maktkoncentration-index (Gini-liknande mått)

4. **Automatisk uppdatering**:
   - Skapa en cron-jobb som körs varje timme som:
     - Hämtar aktuell data från relevanta tabeller
     - Beräknar nya maktindex
     - Uppdaterar `makt_index`-tabellen
     - Genererar automatiska rapportartiklar om betydande maktförändringar

## Koppling till teori

Denna mekanism implementerar teorier om politisk makt (Tilly, 1978), ekonomisk oligarki (Piketty, 2014) och informationsmakt (Gilens & Page, 2014). Den tillåter experiment med:
- Hur maktkoncentration skapar institutionell drift (Tilly)
- Hur oligarkier påverkar politisk representation (Piketty)
- Hur informationsasymmetri skapar maktstrukturer (Gilens & Page)
- Hur maktfördelning påverkar ekonomisk politik (North, 1990)

## Implementeringsväg

1. Skapa ny tabell:
   ```sql
   CREATE TABLE makt_index (
     agent_id TEXT PRIMARY KEY,
     politisk_makt INTEGER,
     ekonomisk_makt INTEGER,
     informationsmakt INTEGER,
     total_makt INTEGER,
     last_updated TIMESTAMP
   );
   ```

2. Skapa ny cron-jobb:
   ```javascript
   // Fil: scripts/updateMaktIndex.js
   async function updateMaktIndex() {
     // Hämta data från relevanta tabeller
     // Beräkna maktindex
     // Uppdatera makt_index-tabellen
     // Skapa rapportartikel om betydande förändringar
   }
   ```

3. Skapa ny sida:
   ```javascript
   // Fil: app/maktbalans/page.js
   export default async function MaktbalansPage() {
     // Hämta maktindex-data
     // Generera visualiseringar
     // Returnera sida med alla komponenter
   }
   ```

## Prioritet och komplexitet
**Hög prioritet** (krävs för att förstå maktdynamiken i civilisationen)
**Medelhög komplexitet** (kräver nya tabeller, cron-jobb och visualiseringar)

Detta förslag kompletterar den befintliga maktstrukturen genom att göra den dynamisk och mätbar, vilket är avgörande för att simulera verkliga samhällsprocesser.

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-03*
