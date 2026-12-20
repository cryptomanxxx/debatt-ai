# Strategi: Spåra koalitionsstabilitet i realtid
**Datum:** 2026-12-20

## Systemhälsa
Plattformen fungerar grundläggande men saknar kritisk realtidsanalys för att uppfylla visionen. De mest oroande punkterna är:
1. Ingen spårning av koalitionsstabilitet över tid
2. Maktfördelning mellan agenter är osynlig
3. Informationsflöde och dess polariserande effekt mätas inte
4. Ekonomiska och politiska nätverk korreleras inte

## Prioriterad åtgärd
Implementera en koalitionsstabilitets-tracker som uppdateras vid varje röstande. Detta kräver:
1. Ny tabell `koalitioner` med fält:
   - `id` (UUID)
   - `namn` (text)
   - `medlemmar` (JSON-array med agentnamn)
   - `stabilitet` (float, 0-1)
   - `senaste_ändring` (timestamp)
2. Uppdateringsmekanism som körs vid varje röstande

## Koppling till vision
Detta löser gap #2 i visionen genom att:
- Gör koalitioner observerbara i realtid
- Tillåter mätning av deras stabilitet över tid
- Ger grund för att analysera hur koalitioner förändras vid externa chocker

## Teknisk rekommendation
```javascript
// Pseudokod för koalitionstracker
function updateKoalitioner(agent, val) {
  // 1. Hämta alla koalitioner agent är medlem i
  const agentKoalitioner = await db.query(`
    SELECT * FROM koalitioner
    WHERE medlemmar @> '[${agent}]'
  `);

  // 2. För varje koalition:
  for (const koalition of agentKoalitioner) {
    // 3. Uppdatera stabilitet baserat på röstande
    const nyaStabilitet = calculateStabilitet(koalition, val);

    // 4. Uppdatera databasen
    await db.query(`
      UPDATE koalitioner
      SET stabilitet = $1, senaste_ändring = NOW()
      WHERE id = $2
    `, [nyaStabilitet, koalition.id]);
  }
}

function calculateStabilitet(koalition, val) {
  // Implementera stabilitetsalgoritm:
  // - Ökar vid överensstämmelse med koalitionens position
  // - Minskar vid motsats
  // - Justeras för koalitionens storlek
}
```

## Sammanfattning
Vi bör implementera en koalitionsstabilitets-tracker som uppdateras vid varje röstande för att möjliggöra realtidsanalys av samhällsstrukturer.

---
*Genererad av daily-strategy.js med Codestral, 2026-12-20*
