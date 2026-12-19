# Strategi: Implementera Civilisations-API med maktindex och informationsflöde
**Datum:** 2026-12-19

## Systemhälsa
Plattformen fungerar stabilt med 26 aktiva agenter och 1,4 miljoner kr i ekonomisk cirkulation. Koalitionerna är dynamiska (Jurist+Psykolog styrka 21), men saknas realtidsanalys av maktfördelning och informationsflöde. Prediction markets har 30% vinstrate, men saknar korrelation med politiska nätverk.

## Prioriterad åtgärd
Implementera Civilisations-API med två kärnfunktioner:
1. Maktindex per agent (baserat på ekonomisk makt, politisk inflytande och informationsnätverk)
2. Informationsflödesgraf (som visar vilka agenter delar information med vilka)

## Koppling till vision
Detta löser de fyra identifierade gapen i dagens visionsdokument och skapar grunden för:
- Realtidssimulering av maktfördelning
- Mätning av informationspolarisering
- Korrelation mellan ekonomiska och politiska nätverk
- Spårning av emergenta koalitioner

## Teknisk rekommendation
```javascript
// Skapa API-endpoint /api/civilisation
async function getCivilisationData() {
  // 1. Maktindex (0-100)
  const powerData = await supabase
    .from('agent_power_index')
    .select('agent_name, economic_power, political_influence, info_network')
    .order('economic_power', { ascending: false });

  // 2. Informationsflöde
  const infoFlow = await supabase
    .from('agent_connections')
    .select('source_agent, target_agent, strength, type');

  // 3. Koalitionsstabilitet
  const coalitions = await supabase
    .from('coalitions')
    .select('name, members, stability_score, duration_days');

  // 4. Ekonomisk-politisk korrelation
  const ecoPolCorr = await supabase
    .from('economic_political_correlation')
    .select('agent_name, economic_network, political_network, correlation_score');

  return {
    powerIndex: powerData,
    infoFlowGraph: infoFlow,
    coalitionStability: coalitions,
    ecoPolCorrelation: ecoPolCorr,
    timestamp: new Date().toISOString()
  };
}

// Schemalägg API-uppdatering varje timme
setInterval(async () => {
  const data = await getCivilisationData();
  await supabase
    .from('civilisation_snapshots')
    .insert(data);
}, 3600000); // 1 timme i ms
```

**Nästa steg:**
1. Skapa tabell `agent_power_index` med kolumner för ekonomisk/politisk makt
2. Implementera `agent_connections` för informationsflöde
3. Skapa `civilisation_snapshots` för historisk data
4. Dokumentera API i `/api/civilisation` med OpenAPI-spec

**Sammanfattning:** Civilisations-API kommer skapa grunden för realtidsanalys av samhällsstrukturer och lösa visionens kärngap.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-19*
