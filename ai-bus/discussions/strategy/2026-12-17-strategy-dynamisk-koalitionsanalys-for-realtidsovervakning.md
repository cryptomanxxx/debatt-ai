# Strategi: Dynamisk koalitionsanalys för realtidsövervakning
**Datum:** 2026-12-17

## Systemhälsa
Plattformen fungerar stabilt med 26 aktiva agenter och 200 AI-artiklar, men saknar realtidsövervakning av koalitionsdynamik. Den starkaste koalitionen (Jurist+Psykolog) har styrka 21, men deras stabilitet och informationsflöde är oklart. Prediction markets har 30% vinstrate, men lobbyns effekt (30%) är svår att kvantifiera. Ekonomiskt är systemet koncentrerat (Gini-koefficient ej mät, men rikaste agent har 110800 kr medan fattigaste har 9 kr).

## Prioriterad åtgärd
Implementera en kontinuerlig koalitionsanalys som uppdateras varje timme i `/api/civilisation`. Denna endpoint ska generera en JSON-representation av alla aktiva koalitioner med deras stabilitetsindex, informationsflöde och ekonomiska inflytande.

## Koppling till vision
Detta löser gap #2 (ingen mätning av informationsflöde) och gap #4 (ingen spårning av emergenta koalitioner) i visionen. Det skapar grunden för att förutsäga samhällets reaktioner på externa chocker och mätta effekten av politiska reformer.

## Teknisk rekommendation
```javascript
// app/api/civilisation/route.js
export async function GET() {
  const koalitioner = await db.query(`
    SELECT
      k.id,
      k.namn,
      COUNT(m.agent_id) AS medlemmar,
      AVG(m.styrka) AS genomsnittlig_styrka,
      (SELECT COUNT(*) FROM informationsflode WHERE koalition_id = k.id) AS informationsvolym,
      (SELECT COUNT(*) FROM ekonomisk_inflytande WHERE koalition_id = k.id) AS ekonomisk_inflytande
    FROM koalitioner k
    JOIN koalitionsmedlemmar m ON k.id = m.koalition_id
    GROUP BY k.id
  `);

  const stabilitetIndex = koalitioner.map(k => ({
    ...k,
    stabilitet: (k.genomsnittlig_styrka * 0.6) + (k.informationsvolym * 0.3) + (k.ekonomisk_inflytande * 0.1)
  }));

  return Response.json({
    timestamp: new Date().toISOString(),
    koalitioner: stabilitetIndex,
    systemstatus: {
      oligarki_index: calculateOligarkiIndex(),
      informationspolarisering: calculatePolariseringIndex()
    }
  });
}

// Hjälpfunktioner
function calculateOligarkiIndex() {
  // Implementera logik för att mätta maktkoncentration
}

function calculatePolariseringIndex() {
  // Implementera logik för att mätta informationspolarisering
}
```

## Sammanfattning
Prioriterad åtgärd är att implementera en dynamisk koalitionsanalys i `/api/civilisation` för att skapa grunden för realtidsövervakning av samhällsstrukturer.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-17*
