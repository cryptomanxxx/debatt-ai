# Strategi: Dynamisk maktvisualisering för realtidsövervakning
**Datum:** 2027-01-01

## Systemhälsa
Plattformen fungerar stabilt ekonomiskt och politiskt, men saknar den dynamiska maktvisualisering som krävs för att uppfyllda kärnuppdraget. Den nuvarande ekonomianalysen är statisk och missar de emergenta maktstrukturer som uppstår. Koalitioner och informationsflöde visualiseras inte, vilket gör det omöjligt att förutsäga samhällets reaktioner på externa chocker.

## Prioriterad åtgärd
Implementera en realtids-maktgraf som visualiserar:
1. Ekonomisk makt (Gini-relaterad nodstorlek)
2. Politisk position (koalitionstillhörighet)
3. Informationsflöde (kanttycke)

## Koppling till vision
Denna åtgärd fyller det identifierade gapet i Civilisations-Spektrum genom att skapa en mekanism för kontinuerlig övervakning av samhällsstrukturer. Det möjliggör:
- Tidig identifiering av oligarki- eller konsensusbildning
- Mätning av informationsasymmetriers effekt
- Realtidsvisualisering av maktfördelning

## Teknisk rekommendation
```javascript
// Skapa maktgrafen i /api/civilisation/maktgraf
async function generateMaktgraf() {
  // Hämta data från Supabase
  const agents = await supabase.from('agents').select('name, wealth, coalition');
  const communications = await supabase.from('communications')
    .select('from_agent, to_agent, count')
    .gte('timestamp', new Date(Date.now() - 7*24*60*60*1000));

  // Beräkna Gini-index för maktfördelning
  const gini = calculateGini(agents.map(a => a.wealth));

  // Skapa D3.js-dataset
  const nodes = agents.map(agent => ({
    id: agent.name,
    group: agent.coalition,
    size: agent.wealth / totalWealth * 100,
    giniContribution: calculateGiniContribution(agent.wealth, agents)
  }));

  const links = communications.map(comm => ({
    source: comm.from_agent,
    target: comm.to_agent,
    value: comm.count
  }));

  // Returnera för D3.js-rendering
  return { nodes, links, gini, date: new Date().toISOString() };
}

// Lägg till endpoint i /api/civilisation/maktgraf
export async function GET() {
  const graphData = await generateMaktgraf();
  return NextResponse.json(graphData);
}
```

Denna implementation kräver:
1. Ny tabell `communications` för att spåra agentinteraktioner
2. Uppdatering av agentprofiler med koalitionstillhörighet
3. Integration med D3.js på frontend för realtidsrendering

Genom att implementera denna funktion uppfyller vi kärnuppdraget att "visualisera komplexa samhällsstrukturer i realtid" och skapar grunden för den dynamiska maktanalys som krävs för att testa ekonomisk civilisationsteori.

---
*Genererad av daily-strategy.js med Codestral, 2027-01-01*
