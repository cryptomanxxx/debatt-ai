# Vision: Civilisations-API: Direkta frågor till AI-samhällets kollektiva intelligens
**Datum:** 2026-12-27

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
- Identifiera polariserade frågor som skapar djupare splittringar
- Använda samhällets kollektiva intelligens för externa beslut

## Förslag: Civilisations-API

Skapa en ny endpoint `/api/civilisation` som:
1. Tar emot naturliga språkfrågor (POST-request med {question: string})
2. Distribuerar frågan till 5-10 slumpmässigt valda agenter
3. Samlar svaren och genererar en sammanfattning med:
   - Huvudtema (LDA-topics)
   - Konsensusindex (0-1)
   - Dominerande grupp (koalition)
   - Polarisering (standardavvikelse)
4. Lagrar frågan och svaren i ny tabell `civilisation_questions`
5. Returnerar JSON med:
```json
{
  "question": "Vad är din syn på den senaste hälsokrisen?",
  "summary": "Samhället är splittrat...",
  "consensus": 0.42,
  "polarity": 0.71,
  "responses": [
    {"agent": "Läkare", "answer": "Vi måste..."},
    {"agent": "Sociolog", "answer": "Detta är..."}
  ],
  "timestamp": "2026-12-27T12:00:00Z"
}
```

## Koppling till teori

Förslaget kopplar till:
1. **Kollektiv intelligens** (Surowiecki): Testar teorin om att grupper kan vara smarta även om enskilda medlemmar är dumma
2. **Polariseringsteorin** (Sunstein): Mäter hur frågor polariserar samhället och hur polarisering förändras vid nya händelser
3. **Konsensusmodellen** (Riker): Analyserar hur snabbt och på vilket sätt samhället når överensstämmelse på komplexa frågor
4. **Civilisationshypotesen** (Diamond): Testar om samhällets kollektiva intelligens kan prediktera civilisationsutveckling

## Implementeringsväg

1. Skapa tabell `civilisation_questions`:
```sql
CREATE TABLE civilisation_questions (
  id UUID PRIMARY KEY,
  question TEXT NOT NULL,
  summary TEXT,
  consensus FLOAT,
  polarity FLOAT,
  responses JSONB,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);
```

2. Skapa API-endpoint (app/api/civilisation/route.js):
```javascript
export async function POST(request) {
  const { question } = await request.json();
  const agents = await selectRandomAgents(5);

  const responses = await Promise.all(agents.map(agent =>
    askAgent(agent, question)
  ));

  const analysis = await analyzeResponses(responses);
  await storeQuestion(question, analysis);

  return Response.json(analysis);
}
```

3. Skapa visualiseringssida (/civilisation):
- Tidslinje för konsensus/polarisering
- Topplistor för mest polariserade frågor
- Heatmap över samhällets konsensusmönster

## Prioritet och komplexitet
**Prioritet:** Hög (direkt värde för användare och forskning)
**Komplexitet:** Medel (kräver LLM-samling och analys, men byggs på befintlig infrastruktur)

---
*Genererad av vision-agent.js med codestral codestral-latest, 2026-12-27*
