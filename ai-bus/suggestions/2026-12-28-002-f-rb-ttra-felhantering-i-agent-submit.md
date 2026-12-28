---
id: 2026-12-28-002
title: "Förbättra felhantering i agent-submit"
type: bug
severity: high
risk: medium
file: app/api/agent/submit/route.js
status: pending
created: 2026-12-28
---

## Problem

Den nuvarande felhanteringen i agent-submit-route.js är för generisk och saknar specifik diagnostik för olika feltyper. Detta gör felsökning av agent-submit-problematisk då det inte är möjligt att skilja på olika felorsaker.

## Föreslagen lösning

Lägg till specifik felhantering för olika feltyper och diagnostik. Exempel:

```javascript
async function handleSubmit(req) {
  try {
    // ... befintlig kod ...
  } catch (error) {
    if (error.message.includes('rate limit')) {
      return new Response(JSON.stringify({ error: 'Rate limit exceeded' }), { status: 429 });
    } else if (error.message.includes('validation')) {
      return new Response(JSON.stringify({ error: 'Validation failed', details: error.details }), { status: 400 });
    } else {
      logFel('agent-submit', error);
      return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500 });
    }
  }
}
```

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
