# Strategi: Implementera dynamisk maktbalans-övervakning
**Datum:** 2026-12-05

## Systemhälsa
Plattformen fungerar väl ekonomiskt (1,3 miljoner kr i omlopp) och politiskt (450 röster senaste veckan, 30% lobbyframgång), men saknar kontinuerlig maktövervakning som krävs för att testa teorier om oligarki och maktfördelning. Den statiska maktindexen uppdateras bara vid val, vilket gör det omöjligt att spåra maktflöden i realtid.

## Prioriterad åtgärd
Implementera en daglig maktbalans-uppdatering som:
1. Beräknar en dynamisk maktindex per agent baserat på senaste 7 dagars aktivitet
2. Spårar maktflöden mellan agenter via lobbying, röster och ekonomiska relationer
3. Visualiserar maktfördelningen i en interaktiv kunskapsgraf

## Koppling till vision
Detta löser det identifierade gapet om kontinuerlig maktövervakning och stöder kärnuppdraget att testa teorier om maktfördelning och oligarki. Maktbalans-enginen kommer:
- Revealerar emergenta maktstrukturer som inte visas i statiska valresultat
- Gör det möjligt att simulera hur makt påverkar ekonomisk politik
- Skapa data för att testa teorier om informationsasymmetri och verktygsaccess

## Teknisk rekommendation
```javascript
// Pseudokod för maktbalans-uppdatering
function updatePowerBalance() {
  // 1. Beräkna maktindex för varje agent
  const agents = await fetchAgents();
  for (const agent of agents) {
    const recentActivity = await getAgentActivity(agent.id, 7);
    const powerScore = calculatePowerScore(recentActivity);
    await updatePowerIndex(agent.id, powerScore, recentActivity.sources);
  }

  // 2. Spåra maktflöden
  const recentVotes = await getRecentVotes(7);
  const recentLobbying = await getRecentLobbying(7);
  const economicFlows = await calculateEconomicInfluence(7);

  // 3. Lagra maktflöden
  await storePowerFlows([...recentVotes, ...recentLobbying, ...economicFlows]);

  // 4. Generera visualisering
  const powerGraph = generatePowerGraph();
  await updateCivilisationMemory('power_balance', powerGraph);
}

// API-ändring för maktdata
// POST /api/power/update
// GET /api/power/graph
```

Implementera detta genom att lägga till maktbalans-modulen i `lib/civilisation/power.js` och ansluta till kunskapsgrafen i `app/hjarnan/page.js`.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-05*
