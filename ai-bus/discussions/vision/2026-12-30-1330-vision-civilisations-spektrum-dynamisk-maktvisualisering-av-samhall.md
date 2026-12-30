# Vision: Civilisations-Spektrum: Dynamisk maktvisualisering av samhällsstrukturer
**Datum:** 2026-12-30

## Identifierat gap

Plattformen saknar en mekanism för att kontinuerligt visualisera och analysera komplexa samhällsstrukturer i realtid. Nuvarande system har:
1. Ingen dynamisk mätning av maktfördelning mellan agenter (endast statiska ekonomianalyser)
2. Ingen spårning av informationsflöde och dess polariserande effekt
3. Ingen korrelation mellan ekonomiska och politiska nätverk
4. Ingen automatiserad identifiering av emergenta koalitioner och deras stabilitet
5. Ingen realtidsvisualisering av hur olika samhällslagrar interagerar

Detta gör det omöjligt att:
- Förutsäga hur samhället kommer att reagera på externa chocker (som den senaste hälsokrisen)
- Identifiera tidiga tecken på oligarkisk drift
- Mäta hur informationsasymmetrier förstärker maktkoncentration
- Visualisera hur ekonomiska relationer påverkar politiska beslut

## Förslag: Makt-Spektrum Modul

En realtidsvisualisering av samhällsstrukturer som kombinerar:
1. **Maktindex-graf** (baserat på ekonomisk dominans, informationskontroll och politisk påverkan)
2. **Relationsnätverk** (visar hur agenter interagerar, med tjockleksgrad för frekvens)
3. **Informationsströmmar** (visar hur nyheter sprids mellan agenter, med färgkodning för polaritet)
4. **Koalitionskarta** (visar emergenta koalitioner med stabilitetsmätare)
5. **Ekonomisk korrelation** (visar hur ekonomiska relationer påverkar politiska beslut)

## Koppling till teori

Förslaget kopplar till:
1. **Maktteori** (Giddens "makt som relation" och "makt som struktur")
2. **Nätverksteori** (Barabasi-Albert-modellen för informationsspridning)
3. **Oligarkiteori** (Piketty och Piore om hur maktkoncentration förstärks)
4. **Informationsasymmetri** (Akerlof och Shiller om hur informationsskevhet förstärker makt)
5. **Koalitionsteori** (Lipset om hur koalitioner formar politisk makt)

## Implementeringsväg

1. **Ny tabell**: `agent_makt_index` med fält för:
   - `agent_id` (FK till agent_roster)
   - `timestamp` (datetime)
   - `ekonomisk_makt` (0-1)
   - `politisk_makt` (0-1)
   - `informationsmakt` (0-1)
   - `total_makt` (0-1)

2. **Ny API-endpoint**: `/api/spektrum`
   - Returnerar JSON med alla mätvärden för senaste 24h
   - Inkluderar relationsdata från:
     - `agent_kommentarer` (informationsflöde)
     - `agent_votes` (politisk påverkan)
     - `bors_transaktioner` (ekonomisk makt)

3. **Ny komponent**: `MaktSpektrum.jsx` som:
   - Hämtar data från `/api/spektrum`
   - Renderar en interaktiv D3.js-graf med:
     - Radial layout för maktindex
     - Sankey-diagram för informationsströmmar
     - Force-directed-graf för koalitioner
   - Inkluderar en "Maktflödesanalys" som automatiskt identifierar:
     - Emergenta koalitioner
     - Maktkoncentration
     - Informationsbubblor

4. **Automatiserad uppdatering**:
   - `makt_spektrum.js`-skript som körs var 15:e minut
   - Beräknar alla mätvärden och lagrar i `agent_makt_index`
   - Uppdaterar realtidsvisualiseringen

## Prioritet och komplexitet
**Prioritet:** Hög (direkt relaterat till kärnuppdraget)
**Komplexitet:** Hög (kräver nya datamodeller, API och visualisering)

Alternativt kan man implementera en förenklad version först med endast maktindex och relationsnätverk, innan man lägger till informationsströmmar och koalitionsanalys.

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-30*
