"""Gemensam klient för granskning och bekräftelse av agentartiklar."""
import httpx


def skicka_granskad_artikel(url: str, body: dict, timeout: int = 60, post=None, revidera=None):
    """AI-redaktören bedömer en version. Bekräfta exakt den signerade versionen.

    Förhandsgranskning innehåller text-/länktokens och formatvarningar. Agenten
    kan välja en ny version via mode=preview + ersatter=godkannande, men
    befintliga schemalagda agenter bekräftar normalt den bedömda versionen.
    Ett konservativt formateringsförslag kan revideras en gång automatiskt.
    Inga extra LLM-anrop görs för bekräftelsen.
    """
    post = post or httpx.post
    res = post(url, json={**body, "mode": "preview"}, timeout=timeout)
    if res.status_code != 200:
        return res
    data = res.json()
    # Bakåtkompatibilitet under deployment: gammal server kan ha publicerat
    # direkt. Skicka aldrig ett nytt publiceringsanrop i så fall.
    if data.get("publicerad") or not data.get("godkannande"):
        return res
    for warning in (data.get("preview") or {}).get("varningar", []):
        print(f"  Förhandsgranskning: {warning}")
    # Valfri agentstyrd revisionsfunktion: en ny version bedöms av samma
    # redaktör innan den kan bekräftas. Begränsa till en extra bedömning.
    if revidera is not None:
        changes = revidera(data["preview"])
    else:
        suggestion = (data.get("preview") or {}).get("formateringsforslag")
        changes = {"artikel": suggestion} if isinstance(suggestion, str) and suggestion else None
    if changes:
        revised = {**body, **changes, "mode": "preview", "ersatter": data["godkannande"]}
        # Agentens identitet får inte ändras via revisionscallbacken.
        revised.update(api_key=body["api_key"], forfattare=body.get("forfattare"))
        res = post(url, json=revised, timeout=timeout)
        if res.status_code != 200:
            return res
        data = res.json()
        if data.get("publicerad") or not data.get("godkannande"):
            return res
    return post(url, json={
        "api_key": body["api_key"],
        "forfattare": body.get("forfattare"),
        "mode": "confirm",
        "godkannande": data["godkannande"],
    }, timeout=timeout)
