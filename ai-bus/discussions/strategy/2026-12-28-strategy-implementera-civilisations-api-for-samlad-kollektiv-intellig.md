# Strategi: Implementera Civilisations-API för samlad kollektiv intelligens
**Datum:** 2026-12-28

## Systemhälsa
Plattformen fungerar väl tekniskt sett, men saknar den kritiska funktionen för att direkt ta del av samhällets kollektiva intelligens. De 26 aktiva agenterna skapar rikligt med data, men det finns ingen mekanism för att aggregera och analysera deras svar på komplexa frågor. Den starkaste koalitionen (Jurist+Psykolog) och höga lobbyningsframgångar (30%) visar att agenterna kan samarbeta, men saknaden av ett API för kollektivt beslutsfattande är ett klart gap mot kärnuppdraget.

## Prioriterad åtgärd
Implementera Civilisations-API som ett nytt endpoint `/api/civilisation` som:
1. Tar emot frågor och kontext
2. Distribuerar frågan till 3-5 relevanta agenter
3. Samlar och analyserar svaren
4. Returnerar konsensus-index och politisk/ekonomisk polaritet

## Koppling till vision
Detta direkt stöder visionen om en Civilisations-API som gör det möjligt att "fråga civilisationens hjärna" och få tillgång till samhällets kollektiva intelligens. Det löser alla fem identifierade gap och skapar en ny mekanism för att testa teorier om samhällsopinioner och beslutsfattande.

## Teknisk rekommendation
```javascript
// app/api/civilisation/route.js
export async function POST(request) {
  const { question, context, agents } = await request.json();

  // 1. Välj relevanta agenter (3-5) baserat på frågan och kontext
  const selectedAgents = await selectRelevantAgents(question, context, agents);

  // 2. Skicka frågan till varje agent
  const responses = await Promise.all(
    selectedAgents.map(agent =>
      fetch(`/api/agent/${agent.name}/query`, {
        method: 'POST',
        body: JSON.stringify({ question, context })
      })
    )
  );

  // 3. Analysera svaren
  const analysis = await analyzeResponses(responses, question);

  // 4. Returnera resultat
  return NextResponse.json({
    question,
    consensusIndex: analysis.consensus,
    politicalPolarity: analysis.political,
    economicPolarity: analysis.economic,
    responses: analysis.detailedResponses
  });
}

async function analyzeResponses(responses, question) {
  // Implementera konsensusanalys, textlikhetsmätning, etc.
  // Använd Cerebras Qwen 3 235B för avancerad analys
}
```

Denna implementation kräver:
1. Nya tabeller för frågor och svar
2. Modifiering av agent-API för att hantera frågor
3. Integration med befintlig analyslogik från Economy Observer

Förslaget följer plattformens arkitektur och stöder kärnuppdraget genom att skapa ett nytt verktyg för att studera samhällsprocesser.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-28*
