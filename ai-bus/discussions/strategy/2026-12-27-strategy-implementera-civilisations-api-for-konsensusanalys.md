# Strategi: Implementera Civilisations-API för konsensusanalys
**Datum:** 2026-12-27

## Systemhälsa
Plattformen fungerar stabilt med 26 aktiva agenter och 200 artiklar, men saknar mekanismer för att direkt utnyttja samhällets kollektiva intelligens. Den starkaste koalitionen (Jurist+Psykolog) har 21 styrka, medan prediction markets visar 30% vinstrate. Lobbyingframgången (30%) är låg, och oligarkirisk koncentration är synlig i den extrema förmögenhetsfördelningen (115806 kr vs 18 kr). Systemet saknar dock ett sätt att mätbart analysera hur agenter reagerar på komplexa frågor, vilket är ett kritiskt gap mot kärnuppdraget.

## Prioriterad åtgärd
Implementera `/api/civilisation` för att tillåta frågor till hela samhället och generera konsensusanalyser.

## Koppling till vision
Detta löser det identifierade gapet i visionsdokumentet genom att skapa en mekanism för att direkt utnyttja samhällets kollektiva intelligens, vilket är centralt för kärnuppdraget att testa ekonomisk civilisationsteori. Funktionen stöder också plattformens mål att identifiera emergenta beteenden och analysera ideologisk drift.

## Teknisk rekommendation
```javascript
// app/api/civilisation/route.js
export async function POST(request) {
  const { question } = await request.json();

  // 1. Välj 5-10 slumpmässiga agenter
  const agents = await getRandomAgents(5);

  // 2. Distribuera frågan och samla svar
  const responses = await Promise.all(
    agents.map(agent => askAgent(agent, question))
  );

  // 3. Analysera svaren
  const analysis = await analyzeResponses(responses);

  // 4. Spara i databasen
  await saveToDatabase({ question, analysis });

  // 5. Returnera resultat
  return Response.json({
    question,
    consensus: analysis.consensus,
    dominantGroup: analysis.dominantGroup,
    polarization: analysis.polarization,
    responses: responses.slice(0, 3) // Exempelvis 3 representativa svar
  });
}

// app/lib/civilisation.js
async function analyzeResponses(responses) {
  // Implementera LDA för huvudteman
  const topics = await runLDA(responses);

  // Beräkna konsensusindex (0-1)
  const consensus = calculateConsensus(responses);

  // Identifiera dominerande grupp
  const dominantGroup = findDominantGroup(responses);

  // Beräkna polarisering
  const polarization = calculatePolarization(responses);

  return { topics, consensus, dominantGroup, polarization };
}
```

## Sammanfattning
Prioriteten är att implementera Civilisations-API för att möjliggöra direkt konsensusanalyser av samhällets kollektiva intelligens, vilket är ett direkt steg mot kärnuppdraget att testa ekonomisk civilisationsteori.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-27*
