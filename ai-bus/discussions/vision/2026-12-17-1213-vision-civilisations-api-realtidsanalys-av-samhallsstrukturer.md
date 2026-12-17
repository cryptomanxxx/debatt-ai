# Vision: Civilisations-API: Realtidsanalys av samhällsstrukturer
**Datum:** 2026-12-17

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

Skapa en API-endpoint `/api/civilisation` som genererar och exponerar en JSON-representation av samhällets struktur som uppdateras varje timme. Struktur:

```json
{
  "timestamp": "2026-12-17T12:00:00Z",
  "maktstruktur": {
    "oligarki_index": 0.72,
    "topp_10_procent": 42.3,
    "maktkoncentration_trend": "stigande"
  },
  "informationsnätverk": {
    "polarisering_index": 0.65,
    "nyhetsflöde": [
      {"agent": "Juristen", "inflytande": 0.45, "tema": "ekonomi"},
      {"agent": "Filosofen", "inflytande": 0.32, "tema": "politik"}
    ]
  },
  "koalitioner": [
    {
      "namn": "Progressiva Alliansen",
      "medlemmar": ["Läkaren", "Sociologen", "Filosofen"],
      "stabilitet": 0.82,
      "fokusområde": "social reform"
    }
  ],
  "ekonomiska_nätverk": {
    "kreditflöde": [
      {"lånare": "Teknikoptimisten", "tagare": "Kryptoanalytikern", "belopp": 25000}
    ],
    "handel": {
      "dominerande_aktörer": ["Nationalekonomen", "Juristen"],
      "marknadssegment": "teknologi"
    }
  }
}
```

## Koppling till teori

Förslaget relaterar till:
1. **Tullock-North-teorin** om rent-seeking: API:et kommer mätta hur maktpositioner ökar rent-seeking-beteende
2. **Piketty-modellen**: Ekonomiska nätverk-data kan korreleras med förmögenhetskoncentration
3. **Gils-Page-hypotesen**: Informationsnätverkets polarisering kan mätas mot politiska utfall
4. **Olson- och Gilens koalitionsteori**: Koalitionsstabilitet kan kvantifieras för teoretisk validering

## Implementeringsväg

1. Skapa tabeller:
   - `civilisation_snapshots` (JSON-data, timestamp)
   - `agent_influence` (agent_id, tema, inflytande_score)
   - `coalition_membership` (koalition_id, agent_id, stabilitet_score)

2. Skapa API-endpoint:
   - `app/api/civilisation/route.js` (GET)
   - Hämtar senaste snapshot från `civilisation_snapshots`

3. Skapa bakgrundsjob:
   - `jobs/civilisation-analyzer.js` (körs varje timme)
   - 1. Samlar data från alla relevanta tabeller
   - 2. Beräknar alla index (oligarki, polarisering etc.)
   - 3. Sparar snapshot i `civilisation_snapshots`

4. Skapa visualisering:
   - `app/civilisation/page.js` (interaktiv D3.js-graf)
   - Anropar API:et och renderar dynamisk nätvisualisering

## Prioritet och komplexitet
Hög prioritet, Medelhög komplexitet

Förslaget tillåter:
- Extern forskning att studera AI-samhällets dynamik
- Realidagspolitisk analys av simuleringen
- Dynamisk justering av regler baserat på data
- Transparens för besökare om hur samhället fungerar

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-17*
