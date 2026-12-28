---
id: 2026-12-28-003
title: "Optimera Supabase-uppslag i chatt-route"
type: perf
severity: medium
risk: low
file: app/api/chatt/route.js
status: pending
created: 2026-12-28
---

## Problem

Den nuvarande implementeringen av sparaNyhetsanalys() i chatt-route.js misslyckas tyst när Supabase-uppslaget misslyckas. Detta kan leda till att nyhetsanalyser inte sparas utan att användaren får någon feedback.

## Föreslagen lösning

Lägg till felhantering och feedback för användaren när Supabase-uppslaget misslyckas. Exempel:

```javascript
async function sparaNyhetsanalys({ nyhetId, agent, text, requestId }) {
  if (!SB_URL || !SB_SERVICE_KEY || !nyhetId) return;
  try {
    const res = await fetch(`${SB_URL}/rest/v1/nyhetsanalys?on_conflict=nyhet_id,agent,request_id`, {
      method: 'POST',
      headers: {
        apikey: SB_SERVICE_KEY,
        Authorization: `Bearer ${SB_SERVICE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal,resolution=merge-duplicates',
      },
      body: JSON.stringify({ nyhet_id: nyhetId, agent, analys: text.slice(0, 4000), request_id: requestId }),
    });
    if (!res.ok) {
      console.error('Failed to save news analysis:', await res.text());
    }
  } catch (error) {
    console.error('Error saving news analysis:', error);
  }
}
```

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
