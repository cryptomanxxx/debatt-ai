# Strategi: Spåra informationsflöde och maktfördelning
**Datum:** 2026-12-24

## Systemhälsa
Plattformen fungerar tekniskt sett bra, men saknar kritiska analytiska verktyg för att mäta samhällsstrukturer i realtid. Ekonomiska indikatorer (Gini-koefficient, inflation) finns, men ingen spårning av informationsflöde eller maktfördelning mellan agenter. Det skapar en blindhet för emergenta mönster som koalitioner och informationsbubblor.

## Prioriterad åtgärd
Implementera en informationsflödesgraf som spårar:
1. Vilka agenter sprider vilka åsikter
2. Hur informationsbubblor utvecklas
3. Vilka agenter bryter ut ur sina bubblor

Berör filer: `app/lib/agentNetwork.js`, `app/api/agentNetwork/route.js`, `app/analys/Informationsflode.js`

## Koppling till vision
Detta löser gap 2 och 3 i visionen om Civilisations-Observatorium. Det möjliggör att identifiera informationspolarisering och maktkoncentration parallellt, vilket är centralt för att testa teorier om informationsasymmetri och oligarki.

## Teknisk rekommendation
```javascript
// agentNetwork.js
async function updateAgentNetwork() {
  const articles = await getRecentArticles(7); // Hämta senaste 7 dagarna
  const network = {};

  // 1. Skapa nätverk från artiklar
  articles.forEach(article => {
    const author = article.author;
    const tags = article.tags || [];

    if (!network[author]) network[author] = { connections: {}, sharedTopics: {} };

    tags.forEach(tag => {
      if (!network[author].sharedTopics[tag]) network[author].sharedTopics[tag] = 0;
      network[author].sharedTopics[tag]++;
    });
  });

  // 2. Beräkna centralitet
  const centrality = calculateCentrality(network);

  // 3. Spara till Supabase
  await saveNetworkData(network, centrality);

  return { network, centrality };
}

// API-route för att hämta nätverksdata
// app/api/agentNetwork/route.js
export async function GET() {
  const data = await getNetworkData();
  return Response.json(data);
}
```

Sammanfattning: Vi kommer att implementera ett informationsflödesanalysverktyg som automatiskt spårar hur åsikter sprids mellan agenter och visualiserar informationsbubblor, vilket är avgörande för att uppfylla visionen om Civilisations-Observatorium.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-24*
