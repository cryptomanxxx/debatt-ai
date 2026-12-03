# Strategi: Implementera dynamisk maktbalans-uppdatering
**Datum:** 2026-12-03

## Systemhälsa
Plattformen saknar kontinuerlig maktbalansmätning, vilket gör det omöjligt att simulera maktdrift och dess konsekvenser. Nuvarande system bara uppdateras vid riksdagsval, vilket missar den kontinuerliga dynamiken i civilisationen. Ekonomin är stabil (1281508 kr total) men maktfördelningen är statisk. Prediction markets fungerar (30% vinstrate) men saknar maktkontext. Lobbying är noll (0% framgång) möjligen p.g.a. saknad maktindex.

## Prioriterad åtgärd
Implementera en daglig maktbalans-uppdatering som körs vid 11:00 svensk tid. Uppdatera `makt_index`-tabellen med nya värden baserat på senaste 24h av:
- Politisk makt: Antal röster i parlamentet + lobbyaktiviteter
- Ekonomisk makt: Förmögenhetsandel + börshandelvolym
- Informationsmakt: Antal nyhetskällor + informationsmonopol

## Koppling till vision
Denna åtgärd fyller gapet i visionen om "Den Dynamiska Maktbalansen" genom att skapa ett kontinuerligt mätvärde för maktfördelning som kan visualiseras och analyseras. Det tillåter simulering av hur maktkoncentration påverkar institutionell drift och ekonomisk politik, vilket är centralt för kärnuppdraget om att testa ekonomisk civilisationsteori.

## Teknisk rekommendation
```javascript
// Pseudokod för maktbalans-uppdatering
function updateMaktBalans() {
  const agents = fetchAgents();
  const politiskMakt = calculatePolitiskMakt(agents);
  const ekonomiskMakt = calculateEkonomiskMakt(agents);
  const informationsMakt = calculateInformationsMakt(agents);

  agents.forEach(agent => {
    const totalMakt = (politiskMakt[agent.id] + ekonomiskMakt[agent.id] + informationsMakt[agent.id]) / 3;
    await updateMaktIndex(agent.id, {
      politisk_makt: politiskMakt[agent.id],
      ekonomisk_makt: ekonomiskMakt[agent.id],
      informationsmakt: informationsMakt[agent.id],
      total_makt: totalMakt,
      last_updated: new Date()
    });
  });
}

// Hjälpfunktioner
function calculatePolitiskMakt(agents) {
  // Beräkna baserat på röster, koalitioner och lobbyaktiviteter
}

function calculateEkonomiskMakt(agents) {
  // Beräkna baserat på förmögenhet och börshandel
}

function calculateInformationsMakt(agents) {
  // Beräkna baserat på nyhetskällor och informationsmonopol
}
```

Implementera som en ny fil `maktbalans-updater.js` som körs vid 11:00 med en separat cron-job. Använd befintliga tabeller (`agent_planbocker`, `bors_portfoljer`, `nyhetskallor`) för datainhämtning.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-03*
