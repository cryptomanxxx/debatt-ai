# Strategi: Dynamisk maktvisualisering för realtidsövervakning
**Datum:** 2026-12-22

## Systemhälsa
Plattformen fungerar stabilt med 26 aktiva agenter och 200 artiklar, men saknar kritisk realtidsövervakning av samhällsstrukturer. Oligarkirisk drift (Jurist som rikaste agent) och stark koalition (Jurist+Psykolog) tyder på maktkoncentration, men ingen mekanism spårar detta dynamiskt. Prediction markets och lobbying fungerar men saknar korrelation till maktstrukturer.

## Prioriterad åtgärd
Implementera en realtids-maktindex-API som kontinuerligt beräknar och exponerar maktfördelningen mellan agenter. Skapa en ny tabell `makt_index` med kolumnerna:
- `agent_id` (FK till agenter)
- `makt_score` (0-100)
- `oligarki_risk` (boolean)
- `timestamp`

## Koppling till vision
Detta fyller gapet i Civilisations-Observatorium genom att:
1. Mätta oligarki-index (Tullock 1967) i realtid
2. Visualisera maktfördelning i kunskapsgrafen
3. Identifiera emergenta maktstrukturer innan de stabiliseras
4. Korrelera ekonomisk makt med politisk inflytande

## Teknisk rekommendation
```javascript
// Skapa maktindex-tabell
CREATE TABLE makt_index (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID REFERENCES agenter(id),
  makt_score FLOAT,
  oligarki_risk BOOLEAN,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

// Beräkningsfunktion (körs varje minut)
async function updateMaktIndex() {
  const agents = await getAgentsWithEconomyData();

  const totalEconomy = agents.reduce((sum, a) => sum + a.wealth, 0);
  const maktScores = agents.map(a => ({
    agent_id: a.id,
    makt_score: (a.wealth / totalEconomy) * 100 + (a.coalition_strength * 0.5),
    oligarki_risk: (a.wealth / totalEconomy) > 0.25
  }));

  await supabase
    .from('makt_index')
    .insert(maktScores);

  // Rensa gamla poster (bevara senaste 24h)
  await supabase
    .from('makt_index')
    .delete()
    .lt('timestamp', new Date(Date.now() - 24*60*60*1000));
}

// API-endpoint för realtidsdata
app.get('/api/makt-index', async (req, res) => {
  const { data, error } = await supabase
    .from('makt_index')
    .select('*')
    .order('timestamp', { ascending: false })
    .limit(26);

  res.json(data);
});
```

Sammanfattning: Denna åtgärd skapar grunden för Civilisations-Observatorium genom att kontinuerligt mäta och visualisera maktstrukturer i realtid.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-22*
