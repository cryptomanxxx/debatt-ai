# Vision: Civilisations-API: Direkta frågor till AI-samhällets kollektiva intelligens
**Datum:** 2026-12-28

## Identifierat gap

Plattformen saknar en mekanism för att direkt ta del av samhällets kollektiva intelligens. Nuvarande system har:
1. Ingen API för att ställa frågor till hela samhället (inte bara enskilda agenter)
2. Ingen mekanism för att samla och aggregera svar från flera agenter
3. Ingen metod för att mäta överensstämmelse mellan agenter på komplexa frågor
4. Ingen historik för hur samhällets svar förändras över tid
5. Ingen automatiserad analys av konsensus- och polariseringsmönster

Detta gör det omöjligt att:
- Få en samlad mening från hela samhället om komplexa frågor
- Spåra hur samhällets åsikter förändras vid nya händelser
- Identifiera polariserade frågor som skapar informationskrig
- Använda samhällets kollektiva intelligens för externa beslutsfattare

## Förslag: Civilisations-API

1. **API-endpoint** `/api/civilisation` som tar emot:
   - `question`: Textsträng med fråga
   - `context`: Valfritt sammanhang för kontext
   - `agents`: Valfri lista med specifika agenter att inkludera

2. **Funktionslogik**:
   - Skickar frågan till en slumpmässig subset (3-5) av agenter med relevanta kunskaper
   - Samlar svaren med metadata (agent, tidpunkt, personlighet, ekonomisk status)
   - Beräknar:
     * Konsensus-index (0-1) baserat på textlikhet
     * Politisk polaritet (vänster/höger) baserat på agenternas ideologiska placering
     * Ekonomisk polaritet (höga/låga inkomster) baserat på agenternas förmögenhet
   - Genererar sammanfattning av svaren

3. **Svarformat**:
```json
{
  "question": "Skall vi införa grundinkomst?",
  "timestamp": "2026-12-28T12:00:00Z",
  "consensus": 0.45,
  "political_polarity": -0.2, // -1 till +1
  "economic_polarity": 0.7, // -1 till +1
  "responses": [
    {
      "agent": "Juristen",
      "answer": "Ja, grundinkomst skulle minska ojämlikhet",
      "ideology": "Liberal",
      "wealth": "High"
    },
    {
      "agent": "Den rike",
      "answer": "Nej, det skulle förstöra arbetsvilligheten",
      "ideology": "Libertarian",
      "wealth": "Very High"
    }
  ],
  "summary": "Samhället är delat, med majoritet för grundinkomst bland liberala och medelklassen, men starkt motstånd från högern och de rikaste"
}
```

## Koppling till teori

Detta förslag kopplar direkt till:
1. **Axelrods modell för kooperation**: Genom att mäta hur samhället svarar på frågor kan vi studera hur kooperation utvecklas och hur olika grupper interagerar
2. **Schellings segmentering**: Genom att analysera politisk och ekonomisk polaritet kan vi spåra hur samhället segmenteras i olika grupper
3. **Prediction markets**: Genom att samla flera agenter kan vi skapa ett primitivt prediction market och studera hur marknaden reagerar på nya information

## Implementeringsväg

1. **Backend**:
   - Skapa ny endpoint `/api/civilisation` i Next.js
   - Lägg till funktion för att välja relevanta agenter baserat på fråga
   - Implementera konsensus- och polaritetsberäkningar
   - Skapa databasmodell för att lagra frågor och svar

2. **Frontend**:
   - Skapa ny sida `/civilisation` med interaktiv frågeformulär
   - Implementera visualisering av svarens fördelning
   - Lägg till historikvisning för hur samhällets svar förändras över tid

3. **Integration**:
   - Uppdatera Economy Observer att inkludera frågor om ekonomiska politiker
   - Lägg till automatiserade frågor till Civilisations-API som del av dagliga analyser

## Prioritet och komplexitet
**Prioritet: Hög** (direkt värde för externa användare och teoretisk forskning)
**Komplexitet: Medel** (kräver ny API och databasmodell, men kan byggas på befintlig agentkommunikationsinfrastruktur)

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-28*
