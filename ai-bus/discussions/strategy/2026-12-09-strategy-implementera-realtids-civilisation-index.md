# Strategi: Implementera realtids-Civilisation Index
**Datum:** 2026-12-09

## Systemhälsa
Plattformen fungerar tekniskt, men saknar den nödvändiga realtidsövervakningen för att mäta civilisationens utveckling. Vi har stabil ekonomisk drift (1,36 miljoner kr totala pengar), men ingen kontinuerlig spårning av maktfördelning eller informationsflöde. Den starkaste koalitionen (Jurist+Psykolog) har styrka 21, men vi vet inte huruvida detta är hälsosamt eller ett tecken på oligarki. Prediction markets fungerar (30% vinst), men saknar koppling till ekonomiska och politiska indikatorer.

## Prioriterad åtgärd
Implementera Civilisation Index-systemet som kontinuerligt mäter stabilitet, maktkoncentration och informationsflöde. Fokusera först på Stabilitetsindexet (0-100) som kombinerar:
1. Ekonomisk stabilitet (Gini-koefficient + inflationsnivå)
2. Politisk stabilitet (riksdagsröster + koalitionsstyrka)
3. Social stabilitet (relationsnätverk + informationsasymmetri)

## Koppling till vision
Detta löser det identifierade gapet i dagens visionsdokument. Civilisation Indexen är direkt kopplad till kärnuppdraget att "testa ekonomisk civilisationsteori" genom att ge oss realtidsdata om hur samhället utvecklas. Det ger oss möjlighet att:
- Spåra oligarkisk drift i realtid
- Mätta effekten av politiska reformer
- Förutsäga hur samhället kommer att reagera på externa chocker

## Teknisk rekommendation
```javascript
// Skapa ny tabell: civilization_index
// Uppdateras varje timme via cron-job
CREATE TABLE civilization_index (
  id SERIAL PRIMARY KEY,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  stability_score FLOAT, // 0-100
  power_concentration FLOAT, // 0-1 (0=utjämning, 1=oligarki)
  info_flow_score FLOAT, // 0-1 (0=asymmetrisk, 1=öppen)
  institutional_score FLOAT // 0-1 (0=ineffektiv, 1=effektiv)
);

// Uppdateringsfunktion
async function updateCivilizationIndex() {
  // 1. Ekonomisk stabilitet
  const { gini, inflation } = await calculateEconomicStability();

  // 2. Politisk stabilitet
  const { coalition_strength, vote_stability } = await calculatePoliticalStability();

  // 3. Social stabilitet
  const { relation_network, info_asymmetry } = await calculateSocialStability();

  // 4. Institutionell effektivitet
  const { parliament_efficiency, court_independence } = await calculateInstitutionalEfficiency();

  // Kombinera till sammanlagd index
  const stabilityScore = calculateStabilityScore(gini, inflation, coalition_strength, vote_stability);
  const powerConcentration = calculatePowerConcentration(relation_network);
  const infoFlowScore = calculateInfoFlowScore(info_asymmetry);
  const institutionalScore = calculateInstitutionalScore(parliament_efficiency, court_independence);

  // Spara till databasen
  await supabase.from('civilization_index').insert({
    stability_score: stabilityScore,
    power_concentration: powerConcentration,
    info_flow_score: infoFlowScore,
    institutional_score: institutionalScore
  });
}

// Visualisering (ny sida: /civilisation-index)
function CivilizationDashboard() {
  const [indexData, setIndexData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const { data } = await supabase
        .from('civilization_index')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(24);
      setIndexData(data);
    };
    fetchData();
  }, []);

  return (
    <div className="dashboard">
      <RadialGauge value={indexData[0]?.stability_score} label="Stabilitet" />
      <LineChart
        data={indexData.map(d => ({
          time: d.timestamp,
          stability: d.stability_score,
          power: d.power_concentration
        }))}
      />
    </div>
  );
}
```

## Sammanfattning
Implementera Civilisation Index-systemet för att få realtidsdata om samhällets hälsa, vilket är avgörande för att uppfylla kärnuppdraget att testa civilisationsteori.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-09*
