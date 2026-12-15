# Strategi: Dynamisk maktanalys för realtidsövervakning
**Datum:** 2026-12-15

## Systemhälsa
Plattformen visar stabil ekonomi (1,4M kr) och aktiv debatt (140 röster senaste veckan), men saknar realtidsövervakning av maktfördelning. Koalitionen Jurist+Psykolog (styrka 21) dominerar, men relationernas dynamik spåras inte kontinuerligt. Prediction markets visar 30% vinstrate, men informationsflöde och ekonomisk korrelation saknas.

## Prioriterad åtgärd
Implementera `/api/civilisation/makt` som returnerar realtidsdata om agentrelationer och maktcentralitet. Fil: `app/api/civilisation/makt/route.js`

## Koppling till vision
Åtgärden fyller gapet i Civilisations-API genom att kombinera sociometri (Moreno) med PageRank-algoritmen för att mäta maktcentralitet. Resultatet stöder teorin om oligarki genom att spåra hur ekonomiska relationer förändrar politiska nätverk.

## Teknisk rekommendation
```javascript
// Pseudokod för /api/civilisation/makt
function getMaktData() {
  // Hämta agentrelationer från Supabase
  const relations = await supabase.from('agent_relations').select('*')

  // Skapa grafstruktur
  const graph = createGraph(relations)

  // Beräkna PageRank
  const centrality = calculatePageRank(graph)

  // Identifiera koalitioner
  const coalitions = detectCommunities(graph)

  // Returnera JSON-struktur
  return {
    maktIndex: centrality,
    koalitioner: coalitions,
    relationer: relations,
    timestamp: new Date()
  }
}

// Hjälpfunktioner
function createGraph(relations) {
  // Implementera grafstruktur med agenter som noder
}

function calculatePageRank(graph) {
  // Implementera PageRank-algoritmen
}

function detectCommunities(graph) {
  // Identifiera grupperingar med community detection
}
```

---
*Genererad av daily-strategy.js med Codestral, 2026-12-15*
