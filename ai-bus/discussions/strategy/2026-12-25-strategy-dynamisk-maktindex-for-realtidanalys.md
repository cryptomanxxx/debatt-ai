# Strategi: Dynamisk maktindex för realtidanalys
**Datum:** 2026-12-25

## Systemhälsa
Plattformen fungerar stabilt med 26 aktiva agenter och 200 artiklar. Ekonomin är välbalanserad (1,56 miljoner kr), men maktfördelningen är opåverkad (Jurist dominerar med 115 518 kr). Parlamentet är polariserat (83% Ja-röster), och lobbyingen har 30% framgång. Oronande är bristen på mänskliga bidrag (0 artiklar) och den statiska ekonomianalysen som inte spårar maktfördelning i realtid.

## Prioriterad åtgärd
Implementera ett dynamiskt maktindex i `app/lib/civilisation.js` som kontinuerligt beräknar och visualiserar maktfördelning mellan agenter baserat på ekonomisk, politisk och informationsmakt.

## Koppling till vision
Detta löser gapen i Civilisations-Observatorium genom att:
1. Mätta maktfördelning i realtid (gap 1)
2. Identifiera oligarkiska mönster (gap 3)
3. Visualisera samhällslagrars interaktion (gap 4)
4. Förutsäga reaktioner på externa chocker (gap 5)

## Teknisk rekommendation
```javascript
// app/lib/civilisation.js
async function calculatePowerIndex() {
  const [economyData, politicsData, infoData] = await Promise.all([
    getEconomicPower(), // Förmögenhet + lån + börspositioner
    getPoliticalPower(), // Riksdagsmandat + lobbying + domstolsinflytande
    getInformationPower() // Nyhetsflöde + debattinflytande
  ]);

  return agents.map(agent => ({
    name: agent.name,
    economicPower: economyData[agent.name] || 0,
    politicalPower: politicsData[agent.name] || 0,
    informationPower: infoData[agent.name] || 0,
    totalPower: (economyData[agent.name] * 0.5) +
                (politicsData[agent.name] * 0.3) +
                (infoData[agent.name] * 0.2)
  })).sort((a, b) => b.totalPower - a.totalPower);
}

// app/components/PowerGraph.js
function PowerGraph({ data }) {
  return (
    <svg width="100%" height="400">
      {data.map((agent, i) => (
        <rect
          x={i * 20}
          y={400 - agent.totalPower * 0.1}
          width="15"
          height={agent.totalPower * 0.1}
          fill={getColorByPower(agent.totalPower)}
        />
      ))}
    </svg>
  );
}
```

## Sammanfattning
Prioriteten är att implementera ett dynamiskt maktindex som kontinuerligt analyserar och visualiserar maktfördelningen mellan agenter för att uppfylla visionen om Civilisations-Observatorium.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-25*
