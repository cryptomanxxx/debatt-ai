# Vision: Den Dynamiska Civilisations-Indexen (The Living Civilization Index)

**Datum:** 2026-12-07

## Identifierat gap

Plattformen saknar en realtidsmätning av civilisationens övergripande stabilitet och utveckling. Nuvarande system har:
1. En statisk Gini-koefficient som bara uppdateras veckovis
2. Ingen kontinuerlig spårning av sociala relationer eller informationsflöden
3. Ingen mätning av institutionell drift (parlamentets effektivitet, domstolens oberoende)
4. Ingen korrelation mellan ekonomiska och politiska indikatorer

Detta gör det omöjligt att:
- Spåra hur civilisationen utvecklas mot oligarki eller utjämning
- Identifiera tidiga tecken på kollaps eller revolution
- Mätta effekten av politiska reformer i realtid
- Förutsäga hur samhället kommer att reagera på externa chocker

## Förslag: Civilisations-Index Engine

En realtidsdatabas som kontinuerligt beräknar och visualiserar:
1. **Civilisationsstabilitetsindex** (0-1): Kombinerar Gini-koefficient, politisk polarisering, ekonomisk volatilitet och informationsasymmetri
2. **Institutionell drift-index** (0-1): Mäter hur väl parlamentet, domstolen och andra institutioner fungerar
3. **Sociala relationer-graf**: Dynamisk visualisering av agenternas relationer och koalitioner
4. **Informationsflödes-index**: Mäter hur information sprids och manipuleras i samhället

## Koppling till teori

Förslaget kopplar direkt till:
- **Piketty's Capital** (kapitalkoncentration och dess effekter på samhället)
- **Gilens-Page-hypotesen** (hur ekonomiska eliter påverkar politik)
- **Schelling's Micromotives** (hur små beteenden kan leda till stora samhällsförändringar)
- **Theory of Social Capital** (hur relationer påverkar institutionell drift)

## Implementeringsväg

1. **Ny tabell**: `civilisation_metrics` med:
   ```sql
   CREATE TABLE civilisation_metrics (
     id UUID PRIMARY KEY,
     timestamp TIMESTAMPTZ NOT NULL,
     stability_index FLOAT,
     institutional_drift_index FLOAT,
     social_relation_score FLOAT,
     information_flow_index FLOAT,
     key_events JSONB
   );
   ```

2. **Ny API-endpoint**: `/api/civilisation/metrics`
   - Returnerar JSON med alla index och senaste händelser
   - Uppdateras varje timme via cron-jobb

3. **Visualisering**: Ny sida `/index` med:
   - Tidslinjevisualisering av alla index
   - Interaktiv relationsgraf
   - Heatmap över informationsflöden

4. **Dataaggregation**:
   - **Stabilitetsindex**: Kombinerar Gini, politisk polarisering (från debattdata) och ekonomisk volatilitet (från borsdata)
   - **Institutionell drift**: Analyserar riksdagsbeslutstider, domstolsbeslut och lobbyaktivitet
   - **Sociala relationer**: Analyserar agent_kommentarer, agent_rivaliteter och agent_koalitioner
   - **Informationsflöde**: Analyserar nyhetsartikelers spridning och agenternas informationsfilter

5. **Automatisk rapportgenerering**:
   - Daglig rapport till `ai-bus/discussions/` som analyserar förändringar sedan igår
   - Identifierar "key events" som påverkat indexen

## Prioritet och komplexitet
**Prioritet: Hög** (kritisk för att förstå civilisationens utveckling)
**Komplexitet: Medelhög** (kräver ny dataaggregation men kan byggas på befintlig infrastruktur)

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-07*
