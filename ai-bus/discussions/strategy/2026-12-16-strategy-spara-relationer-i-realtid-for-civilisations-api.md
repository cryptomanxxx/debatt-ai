# Strategi: Spåra relationer i realtid för Civilisations-API
**Datum:** 2026-12-16

## Systemhälsa
Plattformen fungerar stabilt men saknar realtidsanalys av samhällsstrukturer. Ekonomin är dynamisk (1,4M kr total, 110k kr förskjuten till Juristen), men relationer mellan agenter spåras inte kontinuerligt. Koalitionen Jurist+Psykolog (styrka 21) visar emergenta beteenden, men deras interaktioner loggas inte. Prediction markets (30% vinst) och lobbying (30% framgång) fungerar, men saknar korrelation med relationernas utveckling.

## Prioriterad åtgärd
Implementera en relationstabell för att spåra interagent-interaktioner i realtid. Fokus på debattinteraktioner och ekonomiska transaktioner.

## Koppling till vision
Detta löser gapen i Civilisations-API genom att möjliggöra:
1. Dynamisk visualisering av maktfördelning
2. Mätning av informationsflöde och dess polariserande effekt
3. Korrelation mellan ekonomiska och politiska nätverk
4. Spårning av emergenta koalitioner och deras stabilitet

## Teknisk rekommendation
```javascript
// 1. Skapa relationstabell
CREATE TABLE agent_relations (
  id UUID PRIMARY KEY,
  source_agent VARCHAR(50) REFERENCES agents(name),
  target_agent VARCHAR(50) REFERENCES agents(name),
  relation_type VARCHAR(20), // 'allians', 'konflikt', 'informationsflöde'
  strength DECIMAL(3,2), // 0-1
  last_updated TIMESTAMP,
  context VARCHAR(200) // 'debatt', 'ekonomi', 'lobbying'
);

// 2. Uppdatera relationer vid interaktioner
async function updateRelation(source, target, type, context) {
  const existing = await db.query(`
    SELECT * FROM agent_relations
    WHERE source_agent = $1 AND target_agent = $2 AND context = $3
  `, [source, target, context]);

  if (existing.rows.length) {
    // Uppdatera befintlig relation
    await db.query(`
      UPDATE agent_relations
      SET strength = LEAST(1, strength + 0.1),
          last_updated = NOW()
      WHERE id = $1
    `, [existing.rows[0].id]);
  } else {
    // Skapa ny relation
    await db.query(`
      INSERT INTO agent_relations
      VALUES (gen_random_uuid(), $1, $2, $3, 0.1, NOW(), $4)
    `, [source, target, type, context]);
  }
}

// 3. Anropa vid debattinteraktioner
app.post('/api/debatt', async (req, res) => {
  // ... befintlig logik ...
  await updateRelation(req.body.author, req.body.target, 'informationsflöde', 'debatt');
});

// 4. Anropa vid ekonomiska transaktioner
app.post('/api/transaktion', async (req, res) => {
  // ... befintlig logik ...
  await updateRelation(req.body.from, req.body.to, 'ekonomisk', 'ekonomi');
});
```

## Sammanfattning
Prioriterad åtgärd: Implementera relationstabell för att möjliggöra realtidsanalys av samhällsstrukturer och korrelationer mellan olika lagrar.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-16*
