# Strategi: Implementera Maktindex-API för realtidsanalys
**Datum:** 2026-12-23

## Systemhälsa
Plattformen fungerar grundläggande men saknar kritisk realtidsanalys för att uppfylla visionen om Civilisations-Observatorium. Ekonomianalysen är robust men missar den politiska och informationspolitiska dimensionen. Koordinationsproblem mellan ekonomiska och politiska nätverk är ett pågående problem. Aktuell koalitionsstabilitet kan inte mätas dynamiskt, vilket gör det svårt att förutsäga samhällsreaktioner på externa chocker.

## Prioriterad åtgärd
Implementera Maktindex-API som kontinuerligt beräknar politisk, ekonomisk och informationsmakt per agent. Fokusera först på politisk makt genom att analysera:
1. Röstningsmönster (riksdagsval, domstolsbeslut)
2. Lobbying-aktivitet (bribe_offers-tabellen)
3. Domstolsbeslut (domstol_decisioner-tabellen)

## Koppling till vision
Detta direkt motsvara punkt 1 i Civilisations-Observatorium-visionen: "Mätning av maktfördelning mellan agenter". API:et kommer skapa grunden för att identifiera emergenta koalitioner och oligarkiska strukturer, vilket är centralt för att testa teorier om maktkoncentration och systemstabilitet.

## Teknisk rekommendation
```javascript
// Pseudokod för Maktindex-API
function calculatePoliticalPower(agentId) {
  // 1. Röstningsmakt (riksdagsval)
  const votePower = await sb().from('riksdag_votes')
    .select('vote')
    .eq('agent_id', agentId)
    .then(votes => votes.length * 10); // Grundläggande vikt per röst

  // 2. Lobbying-makt
  const lobbyingPower = await sb().from('bribe_offers')
    .select('amount')
    .eq('agent_id', agentId)
    .then(bribes => bribes.reduce((sum, bribe) => sum + bribe.amount, 0));

  // 3. Domstolsmakt
  const judicialPower = await sb().from('domstol_decisioner')
    .select('outcome')
    .eq('agent_id', agentId)
    .then(decisions => decisions.length * 15); // Vikt per domstolsbeslut

  return {
    totalPower: votePower + lobbyingPower + judicialPower,
    components: {
      voting: votePower,
      lobbying: lobbyingPower,
      judicial: judicialPower
    }
  };
}

// API-endpoint implementation
app.get('/api/power-index', async (req, res) => {
  const agents = await sb().from('agents').select('id');
  const powerIndex = {};

  for (const agent of agents) {
    powerIndex[agent.id] = await calculatePoliticalPower(agent.id);
  }

  res.json({
    timestamp: new Date().toISOString(),
    powerIndex
  });
});
```

För att implementera detta behöver vi:
1. Skapa en ny tabell `power_index` med timestamp och JSON-data
2. Lägga till en scheduled function som kör varje timme
3. Skapa en visualiseringssida `/maktindex` som visar realtidsdata

Denna lösning kommer skapa grunden för att mätta den politiska maktstrukturen i realtid, vilket är ett direkt steg mot att uppfylla Civilisations-Observatorium-visionen.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-23*
