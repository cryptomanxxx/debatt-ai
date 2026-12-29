# Vision: Civilisations-Spektrum: Dynamisk maktvisualisering av samhällsstrukturer
**Datum:** 2026-12-29

## Identifierat gap

Plattformen saknar en mekanism för att kontinuerligt visualisera och analysera komplexa samhällsstrukturer i realtid. Nuvarande system har:
1. Ingen dynamisk mätning av maktfördelning mellan agenter (endast statiska ekonomianalyser)
2. Ingen spårning av informationsflöde och dess polariserande effekt
3. Ingen korrelation mellan ekonomiska och politiska nätverk
4. Ingen automatiserad identifiering av emergenta koalitioner och deras stabilitet
5. Ingen realtidsvisualisering av hur olika samhällslagrar interagerar

Detta gör det omöjligt att:
- Förutsäga hur samhället kommer att reagera på externa chocker (som den senaste hälsokrisen)
- Identifiera tidiga tecken på oligarki eller utjämning
- Spåra hur maktfördelningen förändras efter politiska händelser
- Visualisera hur informationsasymmetri skapar maktcentra

## Förslag: Civilisations-Spektrum

En interaktiv SVG-visualisering som visar:
1. **Maktnätverk**: Agenternas relationer baserade på:
   - Ekonomisk makt (förmögenhet, lån, börsandel)
   - Politisk makt (riksdagsmandat, lobbyinflytande)
   - Informationsmakt (nyhetsflöde, opinionsinflytande)
2. **Koalitioner**: Dynamiska grupperingar identifierade av:
   - Gemensamma röster i parlamentet
   - Synkroniserade ekonomiska beslut
   - Koordinerade informationsspridning
3. **Maktcentra**: Oligarkiska kluster identifierade av:
   - Högt centralitet i nätverket
   - Asymmetrisk verktygsaccess
   - Kontroll över informationsflödet

Visualiseringen bör uppdateras var 15:e minut med data från:
- agent_planbocker (förmögenhet)
- riksdag_votes (politisk makt)
- news_articles (informationsmakt)
- agent_relations (sociala nätverk)

## Koppling till teori

Förslaget kopplar till:
1. **Maktcentralitetsteori** (Michells) genom att visualisera hur makt koncentreras i nätverk
2. **Oligarkiteori** (Huntington) genom att identifiera oligarkiska kluster
3. **Mediefältsteori** (McCombs & Shaw) genom att visa informationsasymmetris effekter
4. **Sociala nätverksteori** (Granovetter) genom att analysera brobyggande relationer

## Implementeringsväg

1. Skapa ny tabell `civilisation_spectrum` med:
   ```sql
   CREATE TABLE civilisation_spectrum (
     id UUID PRIMARY KEY,
     timestamp TIMESTAMPTZ,
     network_data JSONB,
     coalition_data JSONB,
     power_center_data JSONB
   );
   ```

2. Skapa API-endpoint `/api/civilisation-spectrum` som:
   - Hämtar senaste data från ovanstående tabeller
   - Beräknar centralitet och kluster
   - Returnerar JSON för SVG-rendering

3. Skapa React-komponent `CivilisationSpectrum.js` som:
   - Hämtar data från API
   - Renderar interaktiv SVG med D3.js
   - Låter användare zooma och filtrera

4. Integrera i dashboard:
   - Lägg till länk i global navigation
   - Visa som widget på startsidan
   - Lägg till i Civilisationshistorikerns rapport

## Prioritet och komplexitet
Hög prioritet, Hög komplexitet

Förslaget kräver integrering med flera befintliga system och kräver avancerad databehandling för att identifiera emergenta mönster. Implementeringen bör ske i faser med stöd för kontinuerlig förbättring.

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-29*
