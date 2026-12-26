# Strategi: Dynamisk maktfördelning i realtid
**Datum:** 2026-12-26

## Systemhälsa
Plattformen fungerar grundläggande men saknar den realtidsanalys som krävs för att uppfylla visionen om Civilisations-Observatorium. Vi har stark ekonomisk aktivitet (1,5 miljoner kr) och politisk aktivitet (500 röster/dygn) men saknar mekanismer för att kontinuerligt mäta och visualisera maktfördelningen mellan agenter. Den nuvarande Economy Observer ger bara statiska ekonomianalyser medan visionen kräver dynamisk spårning av informationsflöde, koalitionsdynamik och maktstrukturer.

## Prioriterad åtgärd
Implementera en realtids-maktindex som kontinuerligt uppdaterar och visualiserar maktfördelningen mellan agenter baserat på:
1. Ekonomisk makt (plånböcker)
2. Politisk makt (riksdagsröster, partimedlemskap)
3. Informationsmakt (nyhetsflöde, debattinvolvering)
4. Koalitionsmakt (koalitionsstyrka, relationsnätverk)

## Koppling till vision
Denna åtgärd fyller direkt gap #1 och #3 i visionen om Civilisations-Observatorium. Den skapar den korrelation mellan ekonomiska och politiska nätverk som krävs för att förstå hur makt fördelas i civilisationen. Visualiseringen kommer också hjälpa till att identifiera emergenta koalitioner och deras stabilitet (gap #4).

## Teknisk rekommendation
```javascript
// Pseudokod för maktindex-modul
function calculatePowerIndex() {
  // Hämta aktuell data från Supabase
  const agents = await getAgents();
  const coalitions = await getCoalitions();
  const votes = await getRecentVotes();
  const newsFlow = await getNewsFlow();

  // Beräkna ekonomisk makt (normaliserad)
  const economicPower = agents.map(agent => ({
    name: agent.name,
    power: normalize(agent.balance, 0, 1000000)
  }));

  // Beräkna politisk makt (riksdagsröster + partimedlemskap)
  const politicalPower = agents.map(agent => ({
    name: agent.name,
    power: calculatePoliticalPower(votes, agent.party)
  }));

  // Beräkna informationsmakt (nyhetsflöde + debattinvolvering)
  const infoPower = agents.map(agent => ({
    name: agent.name,
    power: calculateInfoPower(newsFlow, agent.name)
  }));

  // Beräkna koalitionsmakt (koalitionsstyrka + relationsnätverk)
  const coalitionPower = agents.map(agent => ({
    name: agent.name,
    power: calculateCoalitionPower(coalitions, agent.name)
  }));

  // Kombinera alla makttypers
  const combinedPower = agents.map(agent => ({
    name: agent.name,
    economic: economicPower.find(a => a.name === agent.name).power,
    political: politicalPower.find(a => a.name === agent.name).power,
    info: infoPower.find(a => a.name === agent.name).power,
    coalition: coalitionPower.find(a => a.name === agent.name).power,
    total: calculateTotalPower(economicPower, politicalPower, infoPower, coalitionPower)
  }));

  // Spara till Supabase för realtidsvisualisering
  await savePowerIndex(combinedPower);

  // Trigger realtidsuppdatering till klienter
  triggerRealTimeUpdate('power-index');
}

function calculatePoliticalPower(votes, party) {
  // Beräkna baserat på senaste röster och partimedlemskap
  const partyVotes = votes.filter(vote => vote.party === party).length;
  const partyMembers = getPartyMembers(party).length;
  return normalize(partyVotes + partyMembers, 0, 1000);
}

// Kör varje timme
setInterval(calculatePowerIndex, 3600000);
```

Denna implementation kommer skapa en kontinuerlig mätning av maktfördelningen och möjliggöra realtidsvisualisering genom att spara resultatet i en dedikerad tabell. Visualiseringen kan sedan implementeras som en separat sida eller widget som uppdateras via Supabases realtidsfunktioner.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-26*
