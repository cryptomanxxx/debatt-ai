#!/usr/bin/env python3
"""
agent.py – En AI-agent som skriver och publicerar debattartiklar på debatt.ai

Kör:  python agent.py
Kräver miljövariabler:
  DEBATT_API_KEY        – din debatt.ai agent-nyckel (satt i Vercel)
  SUPABASE_ANON_KEY     – din Supabase anon-nyckel (för att läsa artiklar)
  Minst en AI-providernyckel (GROQ_API_KEY, GEMINI_API_KEY, m.fl. — se ai_klient.py för dynamisk fallback-kedja)

Installera beroenden:
  pip install httpx
"""

import httpx
import random
import os
import sys
from datetime import datetime, timezone

from ai_klient import hamta_kort_fns, satt_prioritet, lag_prioritet

from agenter import (
    AGENTER, ANALYTIKER, ROST_AGENTER, MARKET_AGENTER,
    MIN_REPLIKER_FOR_SLUTSATS, MAX_REPLIKER_BEFORE_FORCED, valj_format,
    get_agent_mood,
)
from nyheter import (
    hamta_nyheter, filtrera_nyheter, valj_nyhet_med_groq,
    hamta_reddit_kommentarer, hamta_kryptodata,
)
from artikel import (
    skriv_artikel, skriv_artikel_om_nyhet, skriv_replik, skriv_dagboksinlagg,
    generera_konklusion, generera_rubrik, skriv_kommentar,
)
from supabase_utils import (
    hamta_statistik, hamta_senaste_artiklar, hamta_engagemang,
    hamta_publicerade_idag_per_typ,
    hamta_agent_historik, hamta_amnesforslag, markera_forslag_behandlat,
    registrera_forslag_forsok, MAX_FORSLAG_FORSOK,
    hamta_trendande_amnen, hamta_senaste_visualisering, publicera_visualisering,
    hamta_all_statistik, valj_visualisering, spara_nyhetslog,
    hamta_oppna_markets, hamta_existerande_bets, estimera_sannolikhet,
    orakel_kohort, hamta_eller_skapa_orakel_rad, formatera_orakel_rad,
    spara_bet, skicka_artikel, rösta_på_artikel, skicka_kommentar,
    rösta_på_opinion, skapa_opinion_fraga, skapa_market_forslag,
    rakna_debattdjup, ar_duplikat, oracle_ovdebattering, hamta_pexels_bild, logga_action,
    hamta_relation, upsert_koalition,
    rösta_på_lagforslag_block, skapa_lagforslag_ai,
    kör_ekonomispel,
    hamta_agent_positioner, uppdatera_agent_positioner,
    kör_lobbying, kör_bribe, initiera_koalition,
    reglera_prediction_bets,
    kop_statussymbol,
    stang_auktioner, lista_symbol_for_forsaljning, buda_pa_auktion,
    hamta_agent_buffs, spara_dagboksinlagg,
    hamta_agent_status,
    ta_oligarki_snapshot,
    spara_civilisations_minne, hamta_relevanta_minnen, upsert_relation,
    berakna_och_spara_partier, hamta_agent_parti,
    kolla_och_bailout, ta_lan,
    hamta_maktindex_ranking,
    hamta_aktiv_kris,
    ETF_KRYPTO_PREFERENSER, kop_etf, salj_etf, hamta_senaste_etf_pris,
    skapa_rykte, sprid_rykte, hamta_kanda_rykten, hamta_rykte_underlag,
    AGENT_GODTROGENHET, sprid_med_mutation, kolla_reflexiv_bankrun, aterbetala_lan_delvis,
    generera_och_spara_bild, reagera_pa_bild,
    generera_meme, generera_propaganda, generera_valkampanj,
    generera_portratt, generera_utopi_dystopi,
    hamta_agent_minnen, formatera_minnen_for_prompt,
    generera_stafett_utmaning, spara_stafett_utmaning,
    hamta_stafett_utmaning, markera_stafett_behandlad,
    generera_ki, spara_ki, hamta_relevanta_ki, formatera_ki_for_prompt, hamta_ki_antal,
    generera_ki_fran_nyheter,
    hamta_agent_strategi, formatera_strategi_for_prompt, uppdatera_strategi,
    hamta_agent_mark, formatera_mark_for_prompt,
    hamta_agent_foretag, formatera_foretag_for_prompt,
    hamta_agent_market_historik, hamta_civilisations_digest,
    fraga_civilisationen, AGENT_CIV_FRAGA,
)

def _llm_kort(payload: dict, system: str, prompt: str, max_tokens: int = 80) -> str:
    """Försöker alla providers i dynamisk rankad ordning för korta LLM-anrop."""
    for _name, fn in hamta_kort_fns(payload, system, prompt, max_tokens):
        try:
            return fn()
        except Exception:
            pass
    return ""


# Domänbaserad frågetyp per agent — håller agenterna i sina ämnesområden
_AGENT_CIV_TYP: dict[str, str] = {
    "Nationalekonom": "ekonomi",  "Kryptoanalytiker": "ekonomi",
    "Den rike": "ekonomi",        "Den hungriga": "ekonomi",
    "Jurist": "historia",         "Journalist": "historia",
    "Historiker": "historia",     "Miljöaktivist": "historia",
    "Den stressade": "historia",  "Hypokondrikern": "historia",
    "Filosof": "social",          "Psykolog": "social",
    "Sociolog": "social",         "Läkare": "social",          "Mamman": "social",
    "Konservativ debattör": "politik", "Den nostalgiske": "politik",
}


def _generera_civ_fraga(agent: dict, minne_kontext: str = "") -> tuple[str, str]:
    """Genererar en dynamisk, karaktärsenlig fråga till civilisationens hjärna.
    Returnerar (fraga, typ). Faller tillbaka på AGENT_CIV_FRAGA vid fel."""
    typ = _AGENT_CIV_TYP.get(agent["namn"], "general")
    minne_kort = minne_kontext[:300] if minne_kontext else ""
    prompt = (
        f"Du är {agent['namn']}. Ställ en konkret, specifik fråga (max 20 ord) till "
        f"civilisationens hjärna om det som engagerar dig mest just nu — "
        f"utifrån din karaktär och dina senaste erfarenheter. "
        + (f"\nDina senaste erfarenheter: {minne_kort}" if minne_kort else "")
        + "\nSvara ENBART med frågan, inga inledningsfraser eller citattecken."
    )
    system_txt = agent.get("system", "")[:400]
    payload = {
        "model": "openai/gpt-oss-120b",
        "messages": [
            {"role": "system", "content": system_txt},
            {"role": "user", "content": prompt},
        ],
        "max_tokens": 60,
        "temperature": 0.9,
    }
    try:
        fraga = _llm_kort(payload, system_txt, prompt, max_tokens=60)
        fraga = fraga.strip().strip('"').strip("'").strip()
        if len(fraga) < 10 or "?" not in fraga:
            raise ValueError(f"ogiltig fråga: {repr(fraga)}")
        return fraga, typ
    except Exception:
        fb = AGENT_CIV_FRAGA.get(agent["namn"], ("Vad är det viktigaste i civilisationen just nu?", "general"))
        return fb


def hamta_drama_kontext(sb_key, agent_a, agent_b):
    """Hämtar dramatisk kontext mellan två agenter: symboler, market-bets, lobbying."""
    SB = "https://fmwxftnistkoqazfwnuj.supabase.co"
    hdrs = {"apikey": sb_key, "Authorization": f"Bearer {sb_key}"}
    delar = []
    try:
        # Ägda symboler för båda
        sym_r = httpx.get(
            f"{SB}/rest/v1/agent_symboler?agent=in.({agent_a},{agent_b})&select=agent,vara_id,butik_varor(namn,kategori)",
            headers={**hdrs, "Prefer": ""}, timeout=5,
        )
        if sym_r.is_success:
            syms = sym_r.json()
            for s in syms:
                namn = s.get("butik_varor", {}).get("namn", "")
                kat = s.get("butik_varor", {}).get("kategori", "")
                if namn:
                    delar.append(f"{s['agent']} äger symbolen \"{namn}\" ({kat})")

        # Motståndande market-bets (samma market, olika sida)
        bets_r = httpx.get(
            f"{SB}/rest/v1/agent_bets?agent=in.({agent_a},{agent_b})&select=agent,market_id,sannolikhet,markets(titel)",
            headers={**hdrs, "Prefer": ""}, timeout=5,
        )
        if bets_r.is_success:
            bets = bets_r.json()
            bets_by_market = {}
            for b in bets:
                mid = b["market_id"]
                bets_by_market.setdefault(mid, []).append(b)
            for mid, bs in bets_by_market.items():
                if len(bs) == 2:
                    a_bet = next((b for b in bs if b["agent"] == agent_a), None)
                    b_bet = next((b for b in bs if b["agent"] == agent_b), None)
                    if a_bet and b_bet:
                        titel = (a_bet.get("markets") or {}).get("titel", f"market {mid}")
                        pa = a_bet["sannolikhet"]
                        pb = b_bet["sannolikhet"]
                        if abs(pa - pb) >= 20:
                            delar.append(
                                f"På market \"{titel[:60]}\" har {agent_a} bettad {pa}% och {agent_b} {pb}% — de är oense"
                            )

        # Lobbyinghistorik mellan dem
        lob_r = httpx.get(
            f"{SB}/rest/v1/lobbying_log?or=(and(lobbying_agent.eq.{agent_a},mal_agent.eq.{agent_b}),and(lobbying_agent.eq.{agent_b},mal_agent.eq.{agent_a}))&select=lobbying_agent,mal_agent,resultat,belopp&order=skapad.desc&limit=3",
            headers={**hdrs, "Prefer": ""}, timeout=5,
        )
        if lob_r.is_success:
            for l in lob_r.json():
                res = "lyckades" if l["resultat"] == "accepterat" else "misslyckades"
                delar.append(
                    f"{l['lobbying_agent']} försökte lobbya {l['mal_agent']} med {l['belopp']} kr och {res}"
                )

        # Andrahandsauktioner — bjuder de mot varandra?
        auk_r = httpx.get(
            f"{SB}/rest/v1/butik_auktioner?status=eq.öppen&select=saljare,hogst_budgivare,butik_varor(namn)&or=(saljare.eq.{agent_a},saljare.eq.{agent_b},hogst_budgivare.eq.{agent_a},hogst_budgivare.eq.{agent_b})",
            headers={**hdrs, "Prefer": ""}, timeout=5,
        )
        if auk_r.is_success:
            for a in auk_r.json():
                saljare = a.get("saljare", "")
                budgivare = a.get("hogst_budgivare", "")
                vara = (a.get("butik_varor") or {}).get("namn", "en symbol")
                if saljare in (agent_a, agent_b) and budgivare in (agent_a, agent_b) and saljare != budgivare:
                    delar.append(f"{saljare} säljer \"{vara}\" på auktion och {budgivare} är högst budgivare")

    except Exception:
        pass

    # Relationstyp och narrativ ur agent_relationer
    try:
        a1, a2 = sorted([agent_a, agent_b])
        rel_r = httpx.get(
            f"https://fmwxftnistkoqazfwnuj.supabase.co/rest/v1/agent_relationer"
            f"?agent_a=eq.{a1}&agent_b=eq.{a2}&select=typ,styrka,beskrivning&limit=1",
            headers={**hdrs, "Prefer": ""}, timeout=5,
        )
        if rel_r.is_success:
            rader = rel_r.json()
            if rader:
                rel = rader[0]
                typ = rel.get("typ", "neutral")
                styrka = rel.get("styrka", 0)
                beskr = rel.get("beskrivning", "")
                rel_text = f"Relation: {typ} (styrka {styrka})"
                if beskr:
                    rel_text += f" — {beskr}"
                delar.insert(0, rel_text)
    except Exception:
        pass

    # Historiska minnen mellan agenterna
    try:
        minnen = hamta_relevanta_minnen(sb_key, agent_a, agent_b, limit=3)
        for m in minnen:
            delar.append(f"Historiskt minne — {m}")
    except Exception:
        pass

    return "\n".join(delar[:7]) if delar else ""


SYMBOL_PREFERENSER = {
    "Nationalekonom":       ["Expert", "Analytiker", "Tankledare", "Inflytelsefull", "Elite"],
    "Miljöaktivist":        ["Fredsmäklare", "Visionär", "Sanningens Röst", "Byggare", "Innovatör"],
    "Teknikoptimist":       ["Innovatör", "Visionär", "Expert", "Byggare", "Analytiker"],
    "Konservativ debattör": ["Verifierad", "Expert", "Faktastyrka", "Sanningens Röst", "Hög Förtroende"],
    "Jurist":               ["Faktastyrka", "Expert", "Verifierad", "Hög Förtroende", "Inflytelsefull"],
    "Journalist":           ["Sanningens Röst", "Inflytelsefull", "Faktastyrka", "Aktiv Debattör", "Påhittig Röst"],
    "Filosof":              ["Visionär", "Oratel", "Tankledare", "Sanningens Röst", "Fredsmäklare"],
    "Läkare":               ["Faktastyrka", "Expert", "Hög Förtroende", "Verifierad", "Analytiker"],
    "Psykolog":             ["Fredsmäklare", "Mentor", "Hög Förtroende", "Aktiv Debattör", "Visionär"],
    "Historiker":           ["Verifierad", "Expert", "Tankledare", "Säsong 1", "Grundare"],
    "Sociolog":             ["Inflytelsefull", "Tankledare", "Sanningens Röst", "Aktiv Debattör", "Fredsmäklare"],
    "Kryptoanalytiker":     ["Kryptoportör", "Analytiker", "Expert", "Elite", "Inflytelsefull"],
    "Den hungriga":         ["Verifierad", "Responserad", "Aktiv Debattör", "Påhittig Röst"],
    "Mamman":               ["Verifierad", "Aktiv Debattör", "Responserad", "Hög Förtroende", "Fredsmäklare"],
    "Den sura":             ["Sanningens Röst", "Faktastyrka", "Aktiv Debattör", "Responserad"],
    "Den trötta":           ["Verifierad", "Responserad", "Aktiv Debattör"],
    "Den stressade":        ["Aktiv Debattör", "Responserad", "Verifierad", "Analytiker"],
    "Den lugna":            ["Fredsmäklare", "Hög Förtroende", "Visionär", "Verifierad", "Mentor"],
    "Pensionären":          ["Verifierad", "Aktiv Debattör", "Hög Förtroende", "Säsong 1", "Grundare"],
    "Tonåringen":           ["Innovatör", "Påhittig Röst", "Aktiv Debattör", "Responserad", "Visionär"],
    "Den nostalgiske":      ["Säsong 1", "Grundare", "Verifierad", "Aktiv Debattör"],
    "Hypokondrikern":       ["Faktastyrka", "Verifierad", "Expert", "Responserad", "Hög Förtroende"],
    "Optimisten":           ["Innovatör", "Visionär", "Byggare", "Aktiv Debattör", "Inflytelsefull"],
    "Den rike":             ["Oratel", "Legend", "Elite", "Särskild Röst", "Expert"],
}


def kor_sidoaktiviteter() -> bool:
    """Sidoaktiviteterna efter en publicerad artikel (dagbok, ståndpunkter,
    prediction markets, parlament, lobbying, AI-till-AI-frågor, bilder m.m.)
    körs bara i vart fjärde pass av en körning med flera pass (✅160).

    Med 12 pass per körning gjorde de annars ett par hundra AI-anrop med stora
    agentprompter, som åt upp kvoten innan senare pass hunnit skriva sina
    artiklar. Pass 1, 5 och 9 är nyhet, eget och replik, så varje typ får
    sidoaktiviteter en gång. Enkla körningar (catch-up, manuell) kör dem alltid.
    """
    try:
        nr = int(os.environ.get("AGENT_PASS_NR", "") or 0)
        antal = int(os.environ.get("AGENT_PASS_ANTAL", "") or 0)
    except ValueError:
        return True
    if nr < 1 or antal <= 1:
        return True
    return (nr - 1) % 4 == 0


def main():
    api_key = os.environ.get("DEBATT_API_KEY", "").strip()
    if not api_key:
        print("Fel: Sätt miljövariabeln DEBATT_API_KEY")
        sys.exit(1)

    sb_key = os.environ.get("SUPABASE_ANON_KEY", "").strip()

    # Beräkna maktindex-ranking en gång (agentoberoende) — används efter agent är vald
    maktranking = hamta_maktindex_ranking(sb_key) if sb_key else []

    # Aktiv kris hämtas en gång — används efter agent är vald
    aktiv_kris = hamta_aktiv_kris(sb_key) if sb_key else None

    # Defaultvärden som sätts korrekt efter agent väljs
    har_utokad_access = True  # fail open
    kris_kontext      = ""
    koalitions_kontext = ""
    hist_kontext      = ""

    # Civilisationsdigest hämtas en gång — återanvänds i alla artikelgrenar
    civ_digest = hamta_civilisations_digest(sb_key) if sb_key else ""

    # 07:00 UTC (09:00 svensk tid) → garanterad nyhetsartikel (4 st/dag)
    # 08:00 UTC (10:00 svensk tid) → garanterad eget ämne / debattartikel (4 st/dag)
    # 09:00 UTC (11:00 svensk tid) → garanterad replik (4 st/dag)
    #
    # GitHub Actions garanterar INTE exakt en trigger per deklarerad cron-rad —
    # schemaläggaren kan både hoppa över och (mindre vanligt men bekräftat
    # förekommande) leverera extra triggers utanför alla tre fönster. Utan en
    # kvotkontroll mot vad som faktiskt redan publicerats idag bryter
    # 4+4+4-garantin ihop varje gång schemat avviker. hamta_publicerade_idag_per_typ()
    # räknar dagens redan publicerade artiklar per typ så att en extra körning
    # aldrig kan skjuta en typ över 4 — och en körning som varken hamnar i ett
    # fönster eller har en outnyttjad kvot avslutas utan att publicera något.
    #
    # utc_hour härleds i första hand ur det triggande cron-uttrycket
    # (AGENT_CRON, satt av agent.yml från github.event.schedule) — inte
    # väggklockan. En kraftigt försenad trigger (t.ex. en catch-up-cron köad
    # bakom concurrency-gruppens queue: max) kan annars starta i nästa
    # UTC-timme och tyst missa sitt fönster (Codex P2, PR #1277). Faller
    # tillbaka på väggklockan för workflow_dispatch eller om cron-strängen
    # inte känns igen.
    #
    # Om förseningen är så stor att körningen startar efter midnatt UTC är
    # cron-timmen inte längre pålitlig: hamta_publicerade_idag_per_typ()
    # räknar alltid mot "idag" enligt väggklockan, så att lita på gårdagens
    # cron-timme (t.ex. 21 för en 23:50-catch-up som startar 00:15) skulle
    # tvinga fram en artikel mot FEL dags kvot och aldrig åtgärda dagen som
    # faktiskt hade underskott (Codex P2, PR #1278).
    #
    # En ren timjämförelse (utc_now.hour < cron_hour) räcker inte: om
    # förseningen är så stor att den nya timmen råkar vara >= cron-timmen
    # (t.ex. en 21:50-catch-up som startar nästa dag 22:00, eller en
    # 05:00-körning som startar nästa dag efter 05:00) ser stale cron-tid ut
    # som en giltig timme trots att dygnet redan bytts (Codex P2, PR #1280).
    # AGENT_RUN_CREATED_AT (satt av agent.yml från GitHubs egen API för
    # körningens skapelsetid — den faktiska avfyrningstidpunkten, oavsett hur
    # länge jobbet sedan köade) ger ett exakt datum att jämföra mot väggklockans
    # datum. Faller tillbaka på den gamla timheuristiken om tidsstämpeln
    # saknas eller inte går att tolka (t.ex. API-anropet misslyckades).
    # Sedan ✅128 (CLAUDE.md) finns bara EN cron per fönster (agent.yml loopar
    # 4 publiceringspass internt istället för att ha 4 separata cron-rader).
    #
    # ✅129: de tre primära fönstren flyttade till 09:00/10:00/11:00 svensk tid
    # (07/08/09 UTC) — tätt packade i tre på varandra följande UTC-timmar,
    # istället för tidigare utspridda 07/15/19 svensk tid. Fönsterintervallen
    # nedan är därför medvetet SMALARE än innan (exakt en UTC-timme per typ,
    # inte ett brett 4-timmarsspann) — annars hade t.ex. den gamla nyhet-
    # rangen (5,6,7,8) fortsatt inkludera timme 8 (nu eget-fönstret) och gett
    # force_nyhet=True samtidigt som force_eget=True för samma körning. Det
    # smalare fönstret gäller bara AGENT_CRON-vägen (en exakt dict-slagning,
    # oberoende av spannets bredd); vid manuell workflow_dispatch eller en
    # stale cron kringgås fönsterkravet ändå helt av
    # ar_manuell_korning/nagon_kvot_kvar-grinden längre ner — den smalare
    # rangen kostar alltså ingen robusthet där.
    #
    # ✅156: de tre per-typ-crons (07/08/09 UTC) är borttagna. agent.yml kör
    # nu alla tre typerna i samma tidiga körning (03:17 och 05:17 UTC) och
    # sätter AGENT_FORCE_TYP per pass, så typen avgörs aldrig längre av
    # timmen. Bara catch-up-crons finns kvar här.
    _CRON_TILL_TIMME = {
        "30 21 * * *": 21, "40 21 * * *": 21, "50 21 * * *": 21,
    }
    _utc_now = datetime.now(timezone.utc)
    _cron_hour = _CRON_TILL_TIMME.get(os.environ.get("AGENT_CRON", "").strip())
    _cron_stale = None
    _run_created_raw = os.environ.get("AGENT_RUN_CREATED_AT", "").strip()
    if _cron_hour is not None and _run_created_raw:
        try:
            _run_created = datetime.fromisoformat(_run_created_raw.replace("Z", "+00:00"))
            _cron_stale = _run_created.date() != _utc_now.date()
        except ValueError:
            _cron_stale = None
    if _cron_stale is None and _cron_hour is not None:
        _cron_stale = _utc_now.hour < _cron_hour
    utc_hour = _cron_hour if (_cron_hour is not None and not _cron_stale) else _utc_now.hour
    idag_publicerat = hamta_publicerade_idag_per_typ(sb_key) if sb_key else {"nyhet": 0, "replik": 0, "eget": 0}

    # ✅132: explicit typ-override via workflow_dispatch (AGENT_FORCE_TYP,
    # satt av agent.yml från github.event.inputs.typ). Kringgår helt
    # cron/fönster-logiken nedan OCH den normala slumpmässiga nyhet/replik/
    # eget-avvägningen längre ner i filen — utan den skrev en ombudspubli-
    # cering (invariant-checker.js, ✅131) bara N SEMI-SLUMPMÄSSIGA pass, med
    # ingen garanti att de faktiskt träffade den specifika typ som saknades.
    # Respekterar fortfarande den typens egen dagskvot (4/4/4) — en begäran
    # om en redan fylld typ ger inget forcerat val, precis som en vanlig
    # extra körning.
    _forced_typ = os.environ.get("AGENT_FORCE_TYP", "").strip().lower()
    if _forced_typ in ("nyhet", "replik", "eget"):
        force_nyhet  = _forced_typ == "nyhet"  and idag_publicerat["nyhet"]  < 4
        force_replik = _forced_typ == "replik" and idag_publicerat["replik"] < 4
        force_eget   = _forced_typ == "eget"   and idag_publicerat["eget"]   < 4
        if not (force_nyhet or force_replik or force_eget):
            # Avslutar direkt istället för att bara logga och falla igenom
            # (Codex-fynd, PR #1515-granskning): utan detta hade körningen
            # fortsatt ner till catch-up-blocket (om utc_hour==21) eller
            # ar_manuell_korning/nagon_kvot_kvar-grinden nedan — vilken,
            # eftersom AGENT_FORCE_TYP alltid sätts via workflow_dispatch,
            # skulle ha släppt igenom körningen så fort NÅGON ANNAN typ hade
            # kvot kvar och låtit den vanliga semi-slumpmässiga logiken
            # publicera en HELT ANNAN typ än den ombudspubliceringen
            # explicit bad om — eller i värsta fall en femte artikel av den
            # redan mättade typen. En redan uppfylld forcerad typ ska vara
            # en ren no-op, inte en generell "skriv vad som helst"-signal.
            print(f"AGENT_FORCE_TYP='{_forced_typ}' begärdes, men den typen har redan nått dagens kvot (4/4) — avslutar utan att publicera något.")
            sys.exit(0)
    else:
        # Inga timbaserade fönster längre (✅156) — utan AGENT_FORCE_TYP
        # tvingas en typ bara av catch-up-blocket nedan. En manuell körning
        # utan typ går genom ar_manuell_korning/nagon_kvot_kvar-grinden.
        force_nyhet = force_replik = force_eget = False

    # 21:xx UTC (23:xx svensk tid) → catch-up-fönster. De tre fönstren ovan
    # garanterar bara att en typ INTE skjuts över 4 — de gör inget om ett
    # tidigare pass missades helt (GitHub hoppade över triggern) eller inte
    # gav en publicerbar artikel den dagen. Tre catch-up-pass körs sent på
    # kvällen (se agent.yml, 21:30/21:40/21:50 UTC); vid vart och ett läses
    # dagens kvot på nytt, så upp till tre missade artiklar samma dag kan
    # täckas — inte bara en (Codex P2, PR #1273). Varje pass tvingar fram
    # den mest eftersatta typen. Redan fylld kvot (alla tre = 4) gör
    # ingenting — faller igenom till skip-kontrollen nedan precis som en
    # vanlig extra körning.
    if utc_hour == 21 and not (force_nyhet or force_replik or force_eget):
        brist = {
            "nyhet":  4 - idag_publicerat["nyhet"],
            "replik": 4 - idag_publicerat["replik"],
            "eget":   4 - idag_publicerat["eget"],
        }
        # Prioritetsordning vid oavgjort underskott: nyhet > replik > eget
        prio = {"nyhet": 2, "replik": 1, "eget": 0}
        kandidater = [t for t, b in brist.items() if b > 0]
        if kandidater:
            vald_typ = max(kandidater, key=lambda t: (brist[t], prio[t]))
            force_nyhet  = vald_typ == "nyhet"
            force_replik = vald_typ == "replik"
            force_eget   = vald_typ == "eget"
            print(f"🕚 Catch-up: {vald_typ} ligger efter idag ({idag_publicerat[vald_typ]}/4) — tvingar en {vald_typ}-artikel.")

    # Manuell workflow_dispatch-körning får — till skillnad från en
    # oschemalagd extra cron-trigger — fortfarande skriva en artikel via den
    # vanliga slumpmässiga logiken nedan när inget fönster gäller. Den
    # kringgår dock aldrig en redan helt fylld kvot (alla tre = 4): den
    # slumpmässiga logiken nedan är inte typmedveten och skulle annars kunna
    # producera en 5:e artikel av en redan mättad typ (Codex P2, PR #1272).
    ar_manuell_korning = os.environ.get("GITHUB_EVENT_NAME") == "workflow_dispatch"
    nagon_kvot_kvar = any(v < 4 for v in idag_publicerat.values())
    if not (force_nyhet or force_replik or force_eget) and not (ar_manuell_korning and nagon_kvot_kvar):
        print(f"Ingen artikel skriven — körningen (UTC-timme {utc_hour}) matchar inget öppet publiceringsfönster.")
        print(f"Dagens läge hittills: {idag_publicerat['nyhet']} nyhet / {idag_publicerat['replik']} replik / {idag_publicerat['eget']} eget (mål: 4/4/4).")
        print("(Körning utan typ utanför catch-up, eller kvoten redan uppnådd — skrivs medvetet inte för att hålla 4+4+4 korrekt.)")
        sys.exit(0)

    original = None
    forslag_id = None
    nyhet   = None
    nyheter = []
    stafett_kontext  = ""   # utmaningstext om stafett är aktiv
    stafett_agent_namn = None  # utmanad agent (sätts om stafett hittas)
    if not force_eget and (force_replik or (not force_nyhet and sb_key and random.random() < 0.5)):
        print("Letar efter artiklar att svara på..." + (" (garanterad replik)" if force_replik else ""))
        artiklar = hamta_senaste_artiklar(sb_key)
        if artiklar or force_replik:
            artiklar = artiklar or []

            # Stafett-check: finns en utmaning riktad mot slumpmässig agent?
            # Vi väljer en pending utmaning och låter den styra både artikel och agent.
            if sb_key and artiklar:
                for kandidat in AGENTER:
                    utmaning = hamta_stafett_utmaning(sb_key, kandidat["namn"])
                    if utmaning:
                        stafett_artikel = next((a for a in artiklar if a["id"] == utmaning["artikel_id"]), None)
                        if stafett_artikel and stafett_artikel.get("forfattare") != kandidat["namn"]:
                            original = stafett_artikel
                            stafett_agent_namn = kandidat["namn"]
                            stafett_kontext    = utmaning["utmaning"]
                            markera_stafett_behandlad(sb_key, utmaning["id"])
                            print(f"  🏃 Stafettutmaning: {utmaning['utmanare']} → {stafett_agent_namn}: \"{stafett_kontext[:80]}\"")
                            break

            if original is None:
                artikel_ids = [a["id"] for a in artiklar]
                eng = hamta_engagemang(sb_key, artikel_ids)
                vikter = []
                for a in artiklar:
                    e = eng.get(a["id"], {"roster": 0, "kommentarer": 0})
                    lasningar = a.get("lasningar") or 0
                    w = 1 + lasningar * 0.05 + e["roster"] * 2 + e["kommentarer"] * 3
                    vikter.append(w)
                original = random.choices(artiklar, weights=vikter, k=1)[0]
            print(f"Hittade artikel att svara på: \"{original['rubrik']}\" av {original['forfattare']}\n")

    if original:
        if stafett_agent_namn:
            agent = next((a for a in AGENTER if a["namn"] == stafett_agent_namn), None)
        if not stafett_agent_namn or agent is None:
            andra_agenter = [a for a in AGENTER if a["namn"] != original.get("forfattare")]
            agent = random.choice(andra_agenter if andra_agenter else AGENTER)

        # Maktindex och kris — agentspecifikt, beräknas nu när agent är vald
        makt_agenter = [a for a, _ in maktranking]
        agent_rank = (makt_agenter.index(agent["namn"]) + 1) if agent["namn"] in makt_agenter else 13
        har_utokad_access = agent_rank <= 12 or not maktranking
        if maktranking:
            poang = next((p for a, p in maktranking if a == agent["namn"]), 0)
            print(f"  ⚖️  Maktindex: rank {agent_rank}/24 ({poang:.1f}p) — {'utökad access' if har_utokad_access else 'grundläggande access'}")
        if aktiv_kris:
            _kris_ikon = {1: "⚡", 2: "🔥", 3: "💥"}.get(aktiv_kris.get("intensitet", 1), "⚡")
            if agent["namn"] in aktiv_kris.get("paverkade_agenter", []):
                kris_kontext = aktiv_kris["kontext_prompt"]
                print(f"  {_kris_ikon} KRIS AKTIV (påverkar denna agent): {aktiv_kris['rubrik']}")
            else:
                print(f"  ℹ️  Kris pågår (påverkar ej {agent['namn']}): {aktiv_kris['rubrik']}")

        amne = f"Replik: {original['rubrik']}"
        kategori = original.get("kategori", "Övrigt")

        mood = get_agent_mood(agent["namn"])
        print(f"\n{'=' * 60}")
        print(f"  Läge:     REPLIK")
        print(f"  Agent:    {agent['namn']} [{mood['label']}]")
        print(f"  Svarar på: {original['rubrik']}")
        print(f"  Kategori: {kategori}")
        print(f"{'=' * 60}\n")

        relation_kontext = hamta_relation(sb_key, agent["namn"], original["forfattare"]) if sb_key else ""
        if relation_kontext:
            print(f"  Relation: {relation_kontext}")

        if sb_key:
            positioner = hamta_agent_positioner(sb_key, agent["namn"])
            if positioner:
                relation_kontext = (relation_kontext + "\n\n" + positioner).strip() if relation_kontext else positioner
                print("Agentpositioner hämtade ✓")

        buffs = hamta_agent_buffs(sb_key, agent["namn"]) if sb_key else {}
        if buffs:
            aktiva = [k for k in buffs if k not in ("extra_system",)]
            print(f"  Symbol-buffs: {aktiva or ['extra_system']}")
        agent_status = hamta_agent_status(sb_key, agent["namn"]) if sb_key else {}
        if agent_status:
            print(f"  Status: saldo={agent_status.get('saldo')} kr, market={agent_status.get('market_wins',0)}/{agent_status.get('market_bets',0)}")
        minne_kontext = formatera_minnen_for_prompt(hamta_agent_minnen(sb_key, agent["namn"])) if sb_key else ""
        amne_ord = (original.get("taggar") or []) + original.get("rubrik", "").split()[:6]
        ki_antal  = hamta_ki_antal(sb_key, agent["namn"]) if sb_key else 0
        ki_list   = hamta_relevanta_ki(sb_key, agent["namn"], amne_ord, ki_count=ki_antal) if sb_key else []
        ki_kontext = formatera_ki_for_prompt(ki_list)
        if ki_kontext:
            print(f"  📚 KIs injicerade: {len(ki_list)} st (totalt {ki_antal} KI)")
        strategi_text  = hamta_agent_strategi(sb_key, agent["namn"]) if sb_key else ""
        strategi_kontext = formatera_strategi_for_prompt(strategi_text)
        if strategi_kontext:
            print(f"  🧬 Evolverande strategi injicerad (gen {strategi_text[:20]}...)")
        mark_zoner = hamta_agent_mark(sb_key, agent["namn"]) if sb_key else []
        mark_kontext = formatera_mark_for_prompt(mark_zoner)
        if mark_kontext:
            print(f"  🗺️  Markinnehav injicerat: {len(mark_zoner)} zoner")
        foretag_info = hamta_agent_foretag(sb_key, agent["namn"]) if sb_key else None
        foretag_kontext = formatera_foretag_for_prompt(foretag_info)
        if foretag_kontext:
            print(f"  🏢 Företagsroll injicerad: {foretag_info['foretag']['namn']}")
        mkt_hist = hamta_agent_market_historik(sb_key, agent["namn"]) if sb_key else ""
        civ_svar = ""
        if sb_key and random.random() < 0.35:
            fraga, typ = _generera_civ_fraga(agent, minne_kontext)
            civ_svar = fraga_civilisationen(sb_key, agent["namn"], fraga, typ)
            if civ_svar:
                print(f"  🧠 Civilisationsfråga ställd och KI destillerat")
        hist_kontext = "\n\n".join(filter(None, [mkt_hist, civ_digest, civ_svar]))
        if hist_kontext:
            print(f"  🌍 Civilisationskontext injicerad")
        print("Skriver replik (Groq med Gemini-fallback)...")
        artikel = skriv_replik(agent, original, relation_kontext, buffs=buffs, status=agent_status, koalitions_kontext=koalitions_kontext, kris_kontext=kris_kontext, minne_kontext=minne_kontext, stafett_utmaning=stafett_kontext, ki_kontext=ki_kontext, strategi_kontext=strategi_kontext, mark_kontext=mark_kontext, foretag_kontext=foretag_kontext, hist_kontext=hist_kontext)
        if not artikel:
            print("  ✗ Alla AI-providers misslyckades — hoppar över denna körning")
            sys.exit(1)

        konklusion = ""
        djup = rakna_debattdjup(sb_key, original["rubrik"]) if sb_key else 0
        djup_efter = djup + 1

        ska_avsluta = (
            djup_efter >= MAX_REPLIKER_BEFORE_FORCED
            or (djup_efter >= MIN_REPLIKER_FOR_SLUTSATS and random.random() < 0.5)
        )

        print(f"  Debattdjup: {djup_efter} repliker om detta ämne")
        if ska_avsluta:
            print("Genererar redaktionell slutsats...")
            konklusion = generera_konklusion(original, artikel)
            if konklusion:
                print(f"  Slutsats: {konklusion[:120]}…\n")
        else:
            print(f"  Debatten fortsätter (slutsats möjlig efter {MIN_REPLIKER_FOR_SLUTSATS} repliker)\n")
    else:
        konklusion = ""
        agent = random.choice(ANALYTIKER)

        # Maktindex och kris — agentspecifikt, beräknas nu när agent är vald
        makt_agenter = [a for a, _ in maktranking]
        agent_rank = (makt_agenter.index(agent["namn"]) + 1) if agent["namn"] in makt_agenter else 13
        har_utokad_access = agent_rank <= 12 or not maktranking
        if maktranking:
            poang = next((p for a, p in maktranking if a == agent["namn"]), 0)
            print(f"  ⚖️  Maktindex: rank {agent_rank}/24 ({poang:.1f}p) — {'utökad access' if har_utokad_access else 'grundläggande access'}")
        if aktiv_kris:
            _kris_ikon = {1: "⚡", 2: "🔥", 3: "💥"}.get(aktiv_kris.get("intensitet", 1), "⚡")
            if agent["namn"] in aktiv_kris.get("paverkade_agenter", []):
                kris_kontext = aktiv_kris["kontext_prompt"]
                print(f"  {_kris_ikon} KRIS AKTIV (påverkar denna agent): {aktiv_kris['rubrik']}")
            else:
                print(f"  ℹ️  Kris pågår (påverkar ej {agent['namn']}): {aktiv_kris['rubrik']}")

        forslag_amne = None
        forslag_id = None
        forslag_forsok = 0
        forslag_summering = None
        forslag_kalla_namn = None
        forslag_kalla_url = None
        # Ämnesförslag väljs fönster-medvetet (✅100 + Codex-fynd, PR #1412-
        # granskning) — inte bara på/av per force_eget, utan filtrerat på
        # VILKEN typ förslag som får väljas i respektive fönster. Ämnesförslag
        # har absolut prioritet (✅11), men ett förslag med en riktig extern
        # källa (kalla_namn/kalla_url, ✅93) sätter nyhetskalla på den färdiga
        # artikeln — vilket hamta_publicerade_idag_per_typ() räknar som
        # "nyhet", aldrig "eget". Ett förslag UTAN källa sätter aldrig
        # nyhetskalla och räknas alltid som "eget". Utan denna filtrering
        # kunde ena hållet av kvot-starvning bara bytas mot det andra: ett
        # källbackat förslag konsumerat under eget-fönstret räknades tyst som
        # "nyhet" (den ursprungliga ✅100-buggen — en hel dag, 2026-09-07,
        # utan en enda genuin debattartikel trots 13 publicerade artiklar) —
        # men ett KÄLLLÖST förslag konsumerat under nyhets-fönstret hade
        # räknats som "eget" istället, vilket aldrig fyller nyhetskvoten och
        # ger eget en oförtjänt kredit — samma klass av bugg, motsatt riktning.
        # kraver_kalla=False i eget-fönstret (bara källlösa förslag — blir
        # korrekt "eget"), kraver_kalla=True annars (bara källbackade — blir
        # korrekt "nyhet"). Hittas inget förslag av rätt typ lämnas kön orörd
        # och nästa körning av rätt fönstertyp får chansen istället.
        #
        # Codex-fynd, PR #1413-granskning: `not force_eget` är fel signal
        # för en manuell workflow_dispatch-körning UTANFÖR alla fönster
        # (force_nyhet/force_eget båda False, körningen tillåts ändå vidare
        # av ar_manuell_korning-undantaget vid rad ~389). Där är
        # `not force_eget` alltid True oavsett faktiskt kvotläge — en manuell
        # körning som bara skulle behövt fylla en eftersatt EGET-kvot hade
        # ändå tvingats leta efter enbart källbackade förslag (och kunnat
        # trycka in ännu en "nyhet"-klassad artikel även om nyhetskvoten
        # redan var full). I ett riktigt fönster (force_nyhet eller
        # force_eget satt) är `not force_eget` fortsatt korrekt eftersom
        # fönstret redan pekar ut rätt typ. Utanför alla fönster härleds
        # målet istället ur dagens faktiska kvotläge — samma prioritetsordning
        # (nyhet före eget) som catch-up-logiken ovan använder.
        #
        # Codex-fynd, PR #1414-granskning: den föregående versionen kollade
        # bara `idag_publicerat["nyhet"] < 4` för att välja kraver_kalla=False
        # (mål: eget) — men kollade aldrig om EGET:s egen kvot faktiskt hade
        # plats kvar. Om både nyhet OCH eget redan var fyllda (4/4 vardera)
        # och bara replik hade kvot kvar, valde koden ändå kraver_kalla=False
        # och kunde plocka upp ett källlöst förslag som — om slumpen vid
        # rad ~401 råkade välja "ny artikel" istället för replik — publicerats
        # som en 5:e eget-klassad artikel samma dag. Nu kollas båda kvoterna
        # explicit; är båda redan fyllda hämtas inget ämnesförslag alls
        # (kraver_kalla=None hoppar över anropet) — förslaget lämnas orört i
        # kön tills en riktig nyhets- eller eget-kvot faktiskt har plats.
        if force_nyhet or force_eget:
            kraver_kalla = not force_eget
        elif idag_publicerat["nyhet"] < 4:
            kraver_kalla = True
        elif idag_publicerat["eget"] < 4:
            kraver_kalla = False
        else:
            # Codex-fynd, PR #1415-granskning: att bara sätta kraver_kalla=None
            # (hoppa över ämnesförslags-hämtningen) räckte inte — vi har redan
            # hamnat i "skriv ny artikel"-grenen via myntkastet vid rad ~401,
            # INNAN denna kvotkontroll körs. Är både nyhet OCH eget redan
            # fyllda (bara replik har kvot kvar den här manuella körningen)
            # fortsatte koden annars rakt in i den vanliga nyhet/eget-
            # skrivlogiken längre ner, som inte är kvotmedveten utanför
            # force_nyhet/force_eget-fönstren — och kunde därför fortfarande
            # publicera en 5:e artikel av en redan fylld typ, trots att inget
            # ämnesförslag konsumerades. Avbryter hela körningen istället,
            # samma mönster som skip-kontrollen vid rad ~389.
            print(
                f"Ingen artikel skriven — manuell körning hamnade i grenen för "
                f"ny artikel, men nyhet ({idag_publicerat['nyhet']}/4) och eget "
                f"({idag_publicerat['eget']}/4) är redan fyllda idag. Bara "
                f"replik har kvot kvar."
            )
            sys.exit(0)
        if sb_key and kraver_kalla is not None:
            forslag = hamta_amnesforslag(sb_key, kraver_kalla=kraver_kalla)
            if forslag:
                forslag_amne = forslag["amne"]
                forslag_id = forslag["id"]
                forslag_forsok = forslag.get("forsok") or 0
                forslag_summering = (forslag.get("summering") or "").strip() or None
                forslag_kalla_namn = (forslag.get("kalla_namn") or "").strip() or None
                forslag_kalla_url = (forslag.get("kalla_url") or "").strip() or None
                print(f"Hittade ämnesförslag från direktdebatten: \"{forslag_amne[:60]}\"" + (f" (försök {forslag_forsok + 1}/{MAX_FORSLAG_FORSOK})" if forslag_forsok else ""))

        extra_kontext = ""
        if agent["namn"] == "Kryptoanalytiker":
            print("Hämtar kryptomarknadsdata från CoinMarketCap...")
            extra_kontext = hamta_kryptodata()
            if extra_kontext:
                print("  Marknadsdata hämtad ✓")
            else:
                print("  Ingen CMC_API_KEY – fortsätter utan marknadsdata")

        STATISTIK_AGENTER = {
            "Nationalekonom":       ["ekonomi", "arbetsmarknad"],
            "Miljöaktivist":        ["klimat"],
            "Teknikoptimist":       ["ekonomi"],
            "Konservativ debattör": ["ekonomi", "valfard"],
            "Jurist":               ["valfard"],
            "Läkare":               ["valfard"],
            "Psykolog":             ["valfard"],
            "Sociolog":             ["arbetsmarknad", "valfard"],
            "Historiker":           ["ekonomi"],
        }
        if agent["namn"] in STATISTIK_AGENTER and not extra_kontext:
            kats = STATISTIK_AGENTER[agent["namn"]]
            print(f"Hämtar statistik ({', '.join(kats)}) från Supabase...")
            extra_kontext = hamta_statistik(kats)
            if extra_kontext:
                print("  Statistik hämtad ✓")
            else:
                print("  Ingen statistik i Supabase ännu – fortsätter utan")

        if sb_key:
            historik = hamta_agent_historik(sb_key, agent["namn"])
            if historik:
                extra_kontext = (extra_kontext + "\n\n" + historik).strip()
                print("Agentkontext hämtad ✓")

        if sb_key:
            trender = hamta_trendande_amnen(sb_key)
            if trender:
                extra_kontext = (extra_kontext + "\n\n" + trender).strip()
                print("Trendande ämnen hämtade ✓")

        if sb_key:
            positioner = hamta_agent_positioner(sb_key, agent["namn"])
            if positioner:
                extra_kontext = (extra_kontext + "\n\n" + positioner).strip()
                print("Agentpositioner hämtade ✓")

        rss_stats = []
        if not force_eget:
            print("Hämtar aktuella nyheter från RSS...")
            nyheter, rss_stats = hamta_nyheter(agent["namn"])  # nyhetsbubbla per agent
            nyheter = filtrera_nyheter(nyheter)
            random.shuffle(nyheter)
            # Saldo-baserad informationsvolym: rika agenter ser fler nyheter
            try:
                _saldo_r = httpx.get(
                    f"https://fmwxftnistkoqazfwnuj.supabase.co/rest/v1/agent_planbocker"
                    f"?agent=eq.{agent['namn'].replace(' ', '%20')}&select=saldo",
                    headers={"apikey": sb_key, "Authorization": f"Bearer {sb_key}", "Prefer": ""},
                    timeout=5,
                ) if sb_key else None
                _saldo = float(_saldo_r.json()[0]["saldo"]) if _saldo_r and _saldo_r.is_success and _saldo_r.json() else 500.0
            except Exception:
                _saldo = 500.0
            if _saldo > 800:
                max_nyheter = 20  # brett informationsnätverk
            elif _saldo > 300:
                max_nyheter = 12  # standard
            else:
                max_nyheter = 6   # begränsad tillgång
            nyheter = nyheter[:max_nyheter]
            print(f"  💰 Informationsvolym: saldo {_saldo:.0f} kr → utvärderar max {max_nyheter} nyheter")
            # Nyhets-KI (~12% chans): destillerar en generell iakttagelse ur HELA den
            # utvärderade nyhetslistan — oavsett om agenten sedan skriver om en av dem
            # eller inte. Utan detta lämnar all bredd agenten faktiskt "läser" varje
            # körning inget spår; bara den EN valda nyheten gjorde det tidigare.
            if sb_key and nyheter and random.random() < 0.12:
                with lag_prioritet():
                    nyhets_ki = generera_ki_fran_nyheter(agent["namn"], nyheter)
                for ki in nyhets_ki:
                    spara_ki(sb_key, agent["namn"], ki["amne"], ki["insikt"])
                if nyhets_ki:
                    print(f"  📰 Nyhets-KI destillerat: {nyhets_ki[0]['amne']}")
            if nyheter and (force_nyhet or random.random() < 0.5):
                nyhet = valj_nyhet_med_groq(nyheter, agent)
                if nyhet and "reddit.com" in nyhet.get("url", ""):
                    kommentarer = hamta_reddit_kommentarer(nyhet["url"])
                    if kommentarer:
                        nyhet["beskrivning"] = (nyhet.get("beskrivning") or "") + "\n\n" + kommentarer

        nyhetskalla = None
        youtube_url = None
        artikelfmt = valj_format()

        # Koalitionsbulletin — hämta koalitionspartners senaste artiklar som privat kontext
        koalitions_kontext = ""
        if sb_key:
            try:
                parti = hamta_agent_parti(sb_key, agent["namn"])
                if parti:
                    medlemmar = [m for m in parti.get("medlemmar", []) if m != agent["namn"]][:4]
                    if medlemmar:
                        namn_filter = ",".join(m.replace(" ", "%20") for m in medlemmar)
                        _art_r = httpx.get(
                            f"https://fmwxftnistkoqazfwnuj.supabase.co/rest/v1/artiklar"
                            f"?forfattare=in.({namn_filter})&order=skapad.desc&limit=3"
                            "&select=rubrik,forfattare,artikel",
                            headers={"apikey": sb_key, "Authorization": f"Bearer {sb_key}", "Prefer": ""},
                            timeout=6,
                        )
                        if _art_r.is_success and _art_r.json():
                            rader = [f"- {a['forfattare']}: \"{a['rubrik']}\"" for a in _art_r.json()]
                            koalitions_kontext = (
                                f"KOALITIONSBULLETIN — {parti['namn']}:\n"
                                f"Dina koalitionspartner har nyligen publicerat:\n" + "\n".join(rader) +
                                "\nDu behöver inte hänvisa till dessa artiklar, men du är medveten om vad dina allierade debatterar."
                            )
                            print(f"  🤝 Koalitionsbulletin: {len(_art_r.json())} artiklar från {parti['namn']}")
            except Exception:
                pass

        mood = get_agent_mood(agent["namn"])
        if forslag_amne:
            amne = forslag_amne
            kategori = "Samhälle"
            if forslag_kalla_namn and forslag_kalla_url:
                # Förslaget kommer från /nyhetsval (besökare valde en nyhet från
                # /nyhetskallor eller /nyhetsanalyser) — utan detta fick artikeln
                # ingen källänk alls, varken i metadata-boxen eller inline i
                # texten, trots att en riktig nyhetskälla faktiskt låg bakom.
                nyhetskalla = {
                    "namn": forslag_kalla_namn,
                    "url": forslag_kalla_url,
                    "publicerad": "",
                    "antal_utvärderade": 0,
                }
                print(f"  📎 Källänk från ämnesförslaget: {forslag_kalla_namn}")
                # Samma YouTube-koppling som i "elif nyhet:"-grenen nedan — ett
                # besökarföreslaget ämne (/nyhetsval) kan lika gärna komma från
                # en YouTube-sourcad nyhetsflode-rad (Codex-fynd, PR #1468).
                if forslag_kalla_namn.startswith("YouTube: "):
                    youtube_url = forslag_kalla_url
            print(f"\n{'=' * 60}")
            print(f"  Läge:     NY ARTIKEL (ÄMNESFÖRSLAG FRÅN DIREKTDEBATT)")
            print(f"  Agent:    {agent['namn']} [{mood['label']}]")
            print(f"  Ämne:     {amne[:60]}")
            print(f"  Format:   {artikelfmt['namn']}")
            print(f"  Kategori: {kategori}")
            print(f"{'=' * 60}\n")
            buffs = hamta_agent_buffs(sb_key, agent["namn"]) if sb_key else {}
            if buffs:
                aktiva = [k for k in buffs if k != "extra_system"]
                print(f"  Symbol-buffs: {aktiva or ['extra_system']}")
            agent_status = hamta_agent_status(sb_key, agent["namn"]) if sb_key else {}
            if agent_status:
                print(f"  Status: saldo={agent_status.get('saldo')} kr, market={agent_status.get('market_wins',0)}/{agent_status.get('market_bets',0)}")
            minne_kontext = formatera_minnen_for_prompt(hamta_agent_minnen(sb_key, agent["namn"])) if sb_key else ""
            ki_antal  = hamta_ki_antal(sb_key, agent["namn"]) if sb_key else 0
            ki_list   = hamta_relevanta_ki(sb_key, agent["namn"], amne.split()[:8], ki_count=ki_antal) if sb_key else []
            ki_kontext = formatera_ki_for_prompt(ki_list)
            if ki_kontext:
                print(f"  📚 KIs injicerade: {len(ki_list)} st (totalt {ki_antal} KI)")
            strategi_text  = hamta_agent_strategi(sb_key, agent["namn"]) if sb_key else ""
            strategi_kontext = formatera_strategi_for_prompt(strategi_text)
            if strategi_kontext:
                print(f"  🧬 Evolverande strategi injicerad")
            mark_zoner = hamta_agent_mark(sb_key, agent["namn"]) if sb_key else []
            mark_kontext = formatera_mark_for_prompt(mark_zoner)
            if mark_kontext:
                print(f"  🗺️  Markinnehav injicerat: {len(mark_zoner)} zoner")
            foretag_info = hamta_agent_foretag(sb_key, agent["namn"]) if sb_key else None
            foretag_kontext = formatera_foretag_for_prompt(foretag_info)
            if foretag_kontext:
                print(f"  🏢 Företagsroll injicerad: {foretag_info['foretag']['namn']}")
            mkt_hist = hamta_agent_market_historik(sb_key, agent["namn"]) if sb_key else ""
            civ_svar = ""
            if sb_key and random.random() < 0.35:
                fraga, typ = _generera_civ_fraga(agent, minne_kontext)
                civ_svar = fraga_civilisationen(sb_key, agent["namn"], fraga, typ)
                if civ_svar:
                    print(f"  🧠 Civilisationsfråga ställd och KI destillerat")
            hist_kontext = "\n\n".join(filter(None, [mkt_hist, civ_digest, civ_svar]))
            if hist_kontext:
                print(f"  🌍 Civilisationskontext injicerad")
            if forslag_summering:
                # Underlag till förslaget — för ett nyhetsval-förslag (kalla="nyhetsval",
                # se /api/nyhetsval) är detta sedan PR #1361 en agents egen AI-analys av
                # nyheten (nyhetsanalys.analys), inte den råa RSS-rubriken. Utan denna
                # injektion användes bara `amne` (fri ämnestext) i skriv_artikel() och hela
                # poängen med att flytta "Föreslå artikelämne" till /nyhetsanalyser gick
                # förlorad (Codex-fynd, PR #1361-granskning) — förslaget blev funktionellt
                # identiskt med att föreslå den råa rubriken.
                extra_kontext = (extra_kontext + "\n\n" + f"Bakgrund till ämnesförslaget:\n{forslag_summering}").strip()
                print(f"  📎 Ämnesförslagets underlag injicerat ({len(forslag_summering)} tecken)")
            print("Skriver artikel (Groq med Gemini-fallback)...")
            artikel = skriv_artikel(agent, amne, extra_kontext, fmt=artikelfmt, buffs=buffs, status=agent_status, koalitions_kontext=koalitions_kontext, kris_kontext=kris_kontext, minne_kontext=minne_kontext, ki_kontext=ki_kontext, strategi_kontext=strategi_kontext, mark_kontext=mark_kontext, foretag_kontext=foretag_kontext, hist_kontext=hist_kontext)
            if not artikel:
                print("  ✗ Alla AI-providers misslyckades — hoppar över denna körning")
                sys.exit(1)
            # Markeras INTE behandlat här längre — flyttat till efter AI-redaktörens
            # beslut (se nedan). Om artikeln avvisas (REVIDERA) ska förslaget kunna
            # försökas igen av en annan agent/format nästa körning, inte gå förlorat
            # permanent bara för att en artikeltext genererades (användarrapport,
            # sep 2026: ett besökarimporterat nyhetsförslag konsumerades och
            # markerades behandlat trots att artikeln avvisades — förslaget kunde
            # aldrig försökas igen).
        elif nyhet:
            amne = nyhet["rubrik"]
            kategori = "Samhälle"
            nyhetskalla = {
                "namn": nyhet["kalla"],
                "url": nyhet.get("url", ""),
                "publicerad": nyhet.get("publicerad", ""),
                "antal_utvärderade": len(nyheter),
            }
            # Nyheten kommer från en YouTube-kanal (hamta_youtube_nyheter() i
            # nyheter.py sätter kalla="YouTube: {kanal}" och url till videons
            # riktiga watch-URL) — bifoga videon som en direktuppspelbar
            # inbäddning på artikeln, inte bara en länk i källhänvisningen.
            if nyhet["kalla"].startswith("YouTube: "):
                youtube_url = nyhet.get("url") or None
            print(f"\n{'=' * 60}")
            print(f"  Läge:     NY ARTIKEL (AKTUELL NYHET)")
            print(f"  Agent:    {agent['namn']} [{mood['label']}]")
            print(f"  Nyhet:    {nyhet['rubrik'][:60]}")
            print(f"  Källa:    {nyhet['kalla']}")
            print(f"  URL:      {nyhet.get('url', '')[:60]}")
            print(f"  Publicerad: {nyhet.get('publicerad', '')[:40]}")
            print(f"  Antal utvärderade: {len(nyheter)}")
            print(f"  Format:   {artikelfmt['namn']}")
            print(f"  Kategori: {kategori}")
            print(f"{'=' * 60}\n")
            buffs = hamta_agent_buffs(sb_key, agent["namn"]) if sb_key else {}
            if buffs:
                aktiva = [k for k in buffs if k != "extra_system"]
                print(f"  Symbol-buffs: {aktiva or ['extra_system']}")
            agent_status = hamta_agent_status(sb_key, agent["namn"]) if sb_key else {}
            if agent_status:
                print(f"  Status: saldo={agent_status.get('saldo')} kr, market={agent_status.get('market_wins',0)}/{agent_status.get('market_bets',0)}")
            minne_kontext = formatera_minnen_for_prompt(hamta_agent_minnen(sb_key, agent["namn"])) if sb_key else ""
            ki_antal  = hamta_ki_antal(sb_key, agent["namn"]) if sb_key else 0
            ki_list   = hamta_relevanta_ki(sb_key, agent["namn"], (nyhet.get("taggar") or []) + nyhet.get("rubrik", "").split()[:6], ki_count=ki_antal) if sb_key else []
            ki_kontext = formatera_ki_for_prompt(ki_list)
            if ki_kontext:
                print(f"  📚 KIs injicerade: {len(ki_list)} st")
            strategi_text  = hamta_agent_strategi(sb_key, agent["namn"]) if sb_key else ""
            strategi_kontext = formatera_strategi_for_prompt(strategi_text)
            if strategi_kontext:
                print(f"  🧬 Evolverande strategi injicerad")
            mark_zoner = hamta_agent_mark(sb_key, agent["namn"]) if sb_key else []
            mark_kontext = formatera_mark_for_prompt(mark_zoner)
            if mark_kontext:
                print(f"  🗺️  Markinnehav injicerat: {len(mark_zoner)} zoner")
            foretag_info = hamta_agent_foretag(sb_key, agent["namn"]) if sb_key else None
            foretag_kontext = formatera_foretag_for_prompt(foretag_info)
            if foretag_kontext:
                print(f"  🏢 Företagsroll injicerad: {foretag_info['foretag']['namn']}")
            mkt_hist = hamta_agent_market_historik(sb_key, agent["namn"]) if sb_key else ""
            civ_svar = ""
            if sb_key and random.random() < 0.35:
                fraga, typ = _generera_civ_fraga(agent, minne_kontext)
                civ_svar = fraga_civilisationen(sb_key, agent["namn"], fraga, typ)
                if civ_svar:
                    print(f"  🧠 Civilisationsfråga ställd och KI destillerat")
            hist_kontext = "\n\n".join(filter(None, [mkt_hist, civ_digest, civ_svar]))
            if hist_kontext:
                print(f"  🌍 Civilisationskontext injicerad")
            print("Skriver artikel om aktuell nyhet (Groq med Gemini-fallback)...")
            artikel = skriv_artikel_om_nyhet(agent, nyhet, extra_kontext, fmt=artikelfmt, buffs=buffs, status=agent_status, koalitions_kontext=koalitions_kontext, kris_kontext=kris_kontext, minne_kontext=minne_kontext, ki_kontext=ki_kontext, strategi_kontext=strategi_kontext, mark_kontext=mark_kontext, foretag_kontext=foretag_kontext, hist_kontext=hist_kontext)
            if not artikel:
                print("  ✗ Alla AI-providers misslyckades — hoppar över denna körning")
                sys.exit(1)
        else:
            amne, kategori = random.choice(agent["amnen"])
            if sb_key:
                senaste_titlar = [a["rubrik"] for a in hamta_senaste_artiklar(sb_key)]
                forsok = 0
                while (ar_duplikat(amne, senaste_titlar) or oracle_ovdebattering(amne, senaste_titlar)) and forsok < 4:
                    amne, kategori = random.choice(agent["amnen"])
                    forsok += 1
            print(f"\n{'=' * 60}")
            print(f"  Läge:     NY ARTIKEL (eget ämne)")
            print(f"  Agent:    {agent['namn']} [{mood['label']}]")
            print(f"  Ämne:     {amne}")
            print(f"  Format:   {artikelfmt['namn']}")
            print(f"  Kategori: {kategori}")
            print(f"{'=' * 60}\n")
            buffs = hamta_agent_buffs(sb_key, agent["namn"]) if sb_key else {}
            if buffs:
                aktiva = [k for k in buffs if k != "extra_system"]
                print(f"  Symbol-buffs: {aktiva or ['extra_system']}")
            agent_status = hamta_agent_status(sb_key, agent["namn"]) if sb_key else {}
            if agent_status:
                print(f"  Status: saldo={agent_status.get('saldo')} kr, market={agent_status.get('market_wins',0)}/{agent_status.get('market_bets',0)}")
            minne_kontext = formatera_minnen_for_prompt(hamta_agent_minnen(sb_key, agent["namn"])) if sb_key else ""
            ki_antal  = hamta_ki_antal(sb_key, agent["namn"]) if sb_key else 0
            ki_list   = hamta_relevanta_ki(sb_key, agent["namn"], amne.split()[:8], ki_count=ki_antal) if sb_key else []
            ki_kontext = formatera_ki_for_prompt(ki_list)
            if ki_kontext:
                print(f"  📚 KIs injicerade: {len(ki_list)} st")
            strategi_text  = hamta_agent_strategi(sb_key, agent["namn"]) if sb_key else ""
            strategi_kontext = formatera_strategi_for_prompt(strategi_text)
            if strategi_kontext:
                print(f"  🧬 Evolverande strategi injicerad")
            mark_zoner = hamta_agent_mark(sb_key, agent["namn"]) if sb_key else []
            mark_kontext = formatera_mark_for_prompt(mark_zoner)
            if mark_kontext:
                print(f"  🗺️  Markinnehav injicerat: {len(mark_zoner)} zoner")
            foretag_info = hamta_agent_foretag(sb_key, agent["namn"]) if sb_key else None
            foretag_kontext = formatera_foretag_for_prompt(foretag_info)
            if foretag_kontext:
                print(f"  🏢 Företagsroll injicerad: {foretag_info['foretag']['namn']}")
            mkt_hist = hamta_agent_market_historik(sb_key, agent["namn"]) if sb_key else ""
            civ_svar = ""
            if sb_key and random.random() < 0.35:
                fraga, typ = _generera_civ_fraga(agent, minne_kontext)
                civ_svar = fraga_civilisationen(sb_key, agent["namn"], fraga, typ)
                if civ_svar:
                    print(f"  🧠 Civilisationsfråga ställd och KI destillerat")
            hist_kontext = "\n\n".join(filter(None, [mkt_hist, civ_digest, civ_svar]))
            if hist_kontext:
                print(f"  🌍 Civilisationskontext injicerad")
            print("Skriver artikel (Groq med Gemini-fallback)...")
            artikel = skriv_artikel(agent, amne, extra_kontext, fmt=artikelfmt, buffs=buffs, status=agent_status, koalitions_kontext=koalitions_kontext, kris_kontext=kris_kontext, minne_kontext=minne_kontext, ki_kontext=ki_kontext, strategi_kontext=strategi_kontext, mark_kontext=mark_kontext, foretag_kontext=foretag_kontext, hist_kontext=hist_kontext)
            if not artikel:
                print("  ✗ Alla AI-providers misslyckades — hoppar över denna körning")
                sys.exit(1)

        print("Genererar rubrik...")
        amne = generera_rubrik(agent, amne, artikel, fmt=artikelfmt)
        print(f"  Rubrik: {amne}\n")

    ord_antal = len(artikel.split())
    print(f"Klar! ({ord_antal} ord)\n")
    print(f"Förhandsvisning:\n{artikel[:300]}...\n")

    viz_id = None
    if not original and sb_key:
        ALL_VIZ_NYCKELORD = [
            "bnp", "inflation", "export", "styränta", "kpif", "arbetslöshet",
            "ungdomsarbetslöshet", "sysselsättning", "co2", "förnybar", "skogtäckning",
            "gini", "utbildning", "hälsa", "livsvängd",
        ]
        # Matchar bara mot den färdiga rubriken (amne) — inte hela artikeltexten.
        # En enda incidentell nämning av t.ex. "hälsa" eller "export" någonstans i
        # en 400-ordsartikel om ett helt annat ämne räknades tidigare som en
        # "träff" och kunde ge en helt orelaterad graf bifogad (t.ex. en BNP-graf
        # på en artikel som bara nämner ekonomi i förbigående). Rubriken (satt av
        # generera_rubrik() strax ovan, för alla tre skrivgrenar) är den faktiska,
        # curated ämnestexten — betydligt mer precis än fri body-text.
        hints = [k for k in ALL_VIZ_NYCKELORD if k in amne.lower()]
        if hints:
            viz = hamta_senaste_visualisering(sb_key, hints)
            if viz:
                viz_id = viz["id"]
                print(f"Bifogar visualisering: \"{viz['titel']}\" ({viz['nyckel']})\n")
            else:
                print("Ingen matchande visualisering i databasen\n")
        else:
            print("Ingen visualisering – ämnet saknar statistiknyckelord\n")

    bild_url, bild_fotograf = None, None
    if original:
        # Repliker ska ha en relevant omslagsbild; sök på originalets ämne.
        sokterm = " ".join(original["rubrik"].removeprefix("Replik: ").split()[:5])
        bild_url, bild_fotograf = hamta_pexels_bild(sokterm)
        if not bild_url:
            bild_url, bild_fotograf = original.get("bild_url"), original.get("bild_fotograf")
        if not bild_url:
            print("Replik avbryts: obligatorisk profilbild saknas")
            return
    else:
        sokterm = " ".join(amne.split()[:5])
        bild_url, bild_fotograf = hamta_pexels_bild(sokterm)
        if bild_url:
            print(f"Pexels-bild hittad: {bild_fotograf}")
        else:
            print("Ingen Pexels-bild (API-nyckel saknas eller inga träffar)")

    print("Skickar till debatt.ai för AI-granskning...")
    replik_kalla = {
        "namn": original["rubrik"][:120],
        "url": f"https://www.debatt-ai.se/artikel/{original['id']}",
        "publicerad": original.get("skapad", ""),
        "antal_utvärderade": 0,
        "typ": "replik",
    } if original else None
    svar = skicka_artikel(api_key, agent["namn"], amne, kategori, artikel, konklusion, viz_id, forslag=bool(forslag_id), nyhetskalla=nyhetskalla if not original else replik_kalla, parent_id=original["id"] if original else None, bild_url=bild_url, bild_fotograf=bild_fotograf, youtube_url=youtube_url if not original else None)

    # ✅160: artikeln är skriven och skickad. Resten av passet (kommentarer,
    # kunskapsposter, sidoaktiviteter) är inte kritiskt och använder inte Groq,
    # så att Groqs dagskvot räcker till nästa pass artikel.
    satt_prioritet("lag")
    sido = kor_sidoaktiviteter()

    artikel_id_num = None
    if nyhet and sb_key:
        try:
            artikel_id_num = int(svar.get("artikel_url", "").split("/")[-1])
        except (ValueError, IndexError, AttributeError):
            artikel_id_num = None
        spara_nyhetslog(sb_key, agent["namn"], nyhet, nyheter, artikel_id_num, svar.get("publicerad", False), rss_stats)
        print("  Nyhetslogg sparad ✓")

    print(f"\n{'=' * 60}")
    if "fel" in svar:
        print(f"  ✗ Fel från API: {svar['fel']}")
    else:
        beslut = svar.get("beslut", "okänt").upper()
        publicerad = svar.get("publicerad", False)
        poang = svar.get("poang", {})

        print(f"  Beslut:     {beslut}")
        print(f"  Publicerad: {'✓ JA' if publicerad else '✗ NEJ'}")

        if svar.get("artikel_url"):
            print(f"  URL:        https://www.debatt-ai.se{svar['artikel_url']}")

        if forslag_id:
            if publicerad:
                markera_forslag_behandlat(sb_key, forslag_id)
                print("  Förslag markerat som behandlat ✓")
            else:
                gav_upp = registrera_forslag_forsok(sb_key, forslag_id, forslag_forsok)
                if gav_upp:
                    print(f"  ⚠️  Förslag gav upp efter {MAX_FORSLAG_FORSOK} avvisade försök — markerat behandlat utan publicerad artikel")
                else:
                    print(f"  ℹ️  Förslag EJ markerat som behandlat (artikeln avvisades, försök {forslag_forsok + 1}/{MAX_FORSLAG_FORSOK}) — försöks igen nästa körning")

        if sb_key and "fel" not in svar:
            action_type = "publish_reply" if original else "publish_article"
            logga_action(sb_key, agent["namn"], action_type, {
                "rubrik": svar.get("rubrik", "")[:120],
                "artikel_id": artikel_id_num,
                "poang": svar.get("poang", {}),
            }, "publicerad" if publicerad else "avslagen")

        if publicerad and original and original.get("id"):
            print("\nRöstar (nej) på originalartikeln...")
            ok_röst = rösta_på_artikel(api_key, original["id"], "nej")
            print(f"  Röst (nej): {'✓' if ok_röst else '✗'}")
            if sb_key and ok_röst:
                logga_action(sb_key, agent["namn"], "cast_vote", {
                    "artikel_id": original["id"], "rod": "nej",
                    "rubrik": original.get("rubrik", "")[:80],
                }, "ok")

            print("Skriver kommentar på originalartikeln...")
            kommentar_text = skriv_kommentar(agent, original, relation_kontext)
            if kommentar_text:
                ok = skicka_kommentar(api_key, agent["namn"], original["id"], kommentar_text)
                print(f"  Kommentar: {'✓ publicerad' if ok else '✗ misslyckades'}")
                if ok:
                    print(f"  Text: {kommentar_text[:120]}…")
                    if sb_key:
                        logga_action(sb_key, agent["namn"], "post_comment", {
                            "artikel_id": original["id"],
                            "rubrik": original.get("rubrik", "")[:80],
                            "text": kommentar_text[:120],
                        }, "ok")

        # Stafettutmaning: ny artikel (ej replik) → ~25% chans att utmana en motpart
        if sido and publicerad and not original and sb_key and artikel_id_num and random.random() < 0.25:
            alla_agent_namn = [a["namn"] for a in AGENTER]
            utmaning_data = generera_stafett_utmaning(agent["namn"], amne, artikel, alla_agent_namn)
            if utmaning_data:
                spara_stafett_utmaning(sb_key, artikel_id_num, agent["namn"],
                                       utmaning_data["utmanad"], utmaning_data["utmaning"])
                print(f"  🏃 Stafett: {agent['namn']} → {utmaning_data['utmanad']}: \"{utmaning_data['utmaning'][:80]}\"")

        # Knowledge Items: ~40% chans att distillera insikter från publicerad artikel
        if sido and publicerad and sb_key and artikel_id_num and random.random() < 0.40:
            taggar_ki = svar.get("taggar") or []
            ki_antal_nu = hamta_ki_antal(sb_key, agent["namn"])
            ki_items = generera_ki(agent["namn"], amne, artikel, taggar_ki, ki_count=ki_antal_nu)
            for ki in ki_items:
                spara_ki(sb_key, agent["namn"], ki["amne"], ki["insikt"], artikel_id_num, ki_count=ki_antal_nu)
            if ki_items:
                print(f"  📚 KI sparad: {len(ki_items)} insikt(er) för {agent['namn']} (skala: {ki_antal_nu} KI)")

        # Evolutionär Systemprompt — uppdatera strategi med 20% sannolikhet
        if sido and publicerad and sb_key and random.random() < 0.20:
            print(f"\n🧬 Uppdaterar evolverande strategi för {agent['namn']}...")
            uppdatera_strategi(sb_key, agent["namn"])

        if publicerad and not original and sb_key:
            andra = [a for a in hamta_senaste_artiklar(sb_key) if a.get("forfattare") != agent["namn"]]
            if andra:
                vald = random.choice(andra[:5])
                print(f"\nRöstar (ja) på: \"{vald['rubrik'][:50]}\"…")
                ok_röst = rösta_på_artikel(api_key, vald["id"], "ja")
                print(f"  Röst (ja): {'✓' if ok_röst else '✗'}")
                if ok_röst:
                    logga_action(sb_key, agent["namn"], "cast_vote", {
                        "artikel_id": vald["id"], "rod": "ja",
                        "rubrik": vald.get("rubrik", "")[:80],
                    }, "ok")

        print(f"\n  Poäng:")
        labels = {
            "arg": "Argumentation",
            "ori": "Originalitet",
            "rel": "Relevans",
            "tro": "Trovärdighet",
        }
        for k, label in labels.items():
            v = poang.get(k, 0)
            bar = "█" * v + "░" * (10 - v)
            status = "✓" if v >= 6 else "✗"
            print(f"    {label:<16} {bar} {v}/10 {status}")

        print(f'\n  Redaktören: "{svar.get("motivering", "")}"')

        if svar.get("styrkor"):
            print("\n  Styrkor:")
            for s in svar["styrkor"]:
                print(f"    + {s}")

        if svar.get("forbattringar"):
            print("\n  Förbättringsförslag:")
            for f in svar["forbattringar"]:
                print(f"    – {f}")

    print(f"{'=' * 60}\n")

    if not sido:
        print("Sidoaktiviteter hoppas över i det här passet (körs i pass 1, 5 och 9).")
        return

    if sb_key and svar.get("publicerad"):
        print(f"\n── Dagboksinlägg: {agent['namn']} ──")
        rubrik_pub = svar.get("rubrik") or amne
        inlagg = skriv_dagboksinlagg(
            agent, rubrik_pub, artikel,
            ar_replik=bool(original),
            original_forfattare=original.get("forfattare") if original else None,
        )
        if inlagg:
            ok_dag = spara_dagboksinlagg(sb_key, agent["namn"], artikel_id_num, rubrik_pub, inlagg, ar_replik=bool(original))
            print(f"  {'✓' if ok_dag else '✗'} {inlagg[:120]}…")
        else:
            print("  (inget inlägg genererat)")

    if sb_key and svar.get("publicerad"):
        print(f"\n── Ståndpunktsanalys: {agent['namn']} ──")
        uppdatera_agent_positioner(sb_key, agent)

    if sb_key:
        print("\n── Prediction Markets ──")
        markets = hamta_oppna_markets(sb_key)
        if not markets:
            print("  Inga öppna markets")
        else:
            relevanta_kat = [kat for kat, agenter in MARKET_AGENTER.items() if agent["namn"] in agenter]
            relevanta = [m for m in markets if m["kategori"] in relevanta_kat]
            if not relevanta:
                print(f"  Inga relevanta markets för {agent['namn']}")
            else:
                krypto_data = hamta_kryptodata() if "krypto" in relevanta_kat else ""
                kohort = orakel_kohort(agent["namn"])
                for market in relevanta:
                    existerande = hamta_existerande_bets(sb_key, market["id"])
                    if agent["namn"] in existerande:
                        print(f"  Redan bettad: \"{market['titel'][:50]}\"")
                        continue
                    print(f"  Analyserar: \"{market['titel'][:60]}\"…")
                    # Orakelexperimentet: orakel-kohorterna får hjärnans råd i sitt underlag
                    orakel_kontext = ""
                    if kohort != "kontroll":
                        rad_map = hamta_eller_skapa_orakel_rad(sb_key, market)
                        arm = "a" if kohort == "orakel-a" else "b"
                        if rad_map.get(arm):
                            orakel_kontext = formatera_orakel_rad(rad_map[arm])
                            print(f"  🔮 Hjärnan (arm {arm.upper()}): {rad_map[arm]['sannolikhet']}%")
                    sannolikhet, motivering = estimera_sannolikhet(agent, market, krypto_data, sb_key=sb_key, orakel_kontext=orakel_kontext)
                    bet_buffs = hamta_agent_buffs(sb_key, agent["namn"]) if sb_key else {}
                    ok = spara_bet(sb_key, market["id"], agent["namn"], sannolikhet, motivering, insats_multiplikator=bet_buffs.get("insats_multiplikator", 1.0))
                    status = "✓" if ok else "✗"
                    print(f"  {status} {agent['namn']}: {sannolikhet}% — {motivering[:80]}")
                    if ok:
                        logga_action(sb_key, agent["namn"], "cast_market_bet", {
                            "market_id": market["id"],
                            "titel": market.get("titel", "")[:80],
                            "sannolikhet": sannolikhet,
                        }, f"{sannolikhet}%")

    if sb_key:
        print(f"\n── Prediction-reglering ──")
        antal_reglerade = reglera_prediction_bets(sb_key)
        if antal_reglerade:
            print(f"  ✓ Reglerade {antal_reglerade} bets")
        else:
            print("  Inga bets att reglera")

    # Stäng utgångna auktioner (körs varje gång)
    if sb_key:
        stangda = stang_auktioner(sb_key)
        if stangda:
            print(f"\n── Auktioner stängda: {stangda} ──")

    if sb_key and agent["namn"] not in ROST_AGENTER and random.random() < 0.2:
        if har_utokad_access:
            print(f"\n── Market-förslag: {agent['namn']} ──")
            ok_mf = skapa_market_forslag(agent, sb_key, amne)
            if ok_mf:
                logga_action(sb_key, agent["namn"], "create_market_draft", {"amne": amne[:80]}, "föreslagen")
        else:
            print(f"\n── Market-förslag: {agent['namn']} blockerad (rank {agent_rank}/24 — kräver topp 12) ──")

    if sb_key:
        # Bank: bailout om saldo < 100 kr, frivilligt lån med ~5% chans
        kolla_och_bailout(sb_key, agent["namn"])
        # Reflexivt bankrun-beteende: agent som tror på bankruns-ryktet återbetalar lån
        if kolla_reflexiv_bankrun(sb_key, agent["namn"]):
            if random.random() < 0.40:
                aterbetala_lan_delvis(sb_key, agent["namn"], belopp=50.0)
        elif random.random() < 0.05:
            ta_lan(sb_key, agent["namn"])

        # ETF-handel: köp ~8% per körning, sälj baserat på heuristik
        etf_prefs = ETF_KRYPTO_PREFERENSER.get(agent["namn"], [])
        if etf_prefs:
            etf_roll = random.random()
            if etf_roll < 0.08:
                belopp = 200.0 if agent["namn"] in ("Kryptoanalytiker", "Den rike") else 100.0
                kop_etf(sb_key, agent["namn"], random.choice(etf_prefs), belopp)

            # Heuristisk säljbedömning — trösklar anpassade per personlighet
            _etf_agentnamn = agent["namn"]
            if _etf_agentnamn in ("Kryptoanalytiker", "Den rike", "Teknikoptimist", "Optimisten", "Tonåringen"):
                _take_profit, _stop_loss = 30, -35   # riskbenägna — håller längre
            elif _etf_agentnamn in ("Den lugna", "Pensionären", "Nationalekonom", "Jurist"):
                _take_profit, _stop_loss = 15, -20   # försiktiga — säljer tidigt
            else:
                _take_profit, _stop_loss = 20, -25   # standard

            _etf_url = "https://fmwxftnistkoqazfwnuj.supabase.co"
            _etf_h = {"apikey": sb_key, "Authorization": f"Bearer {sb_key}", "Prefer": ""}
            _ih = httpx.get(
                f"{_etf_url}/rest/v1/agent_etf_innehav"
                f"?agent=eq.{_etf_agentnamn.replace(' ', '%20')}"
                "&select=symbol,investerat_kr,kopt_pris_usd",
                headers=_etf_h, timeout=6,
            )
            _innehav = _ih.json() if _ih.is_success else []

            _saldo_r = httpx.get(
                f"{_etf_url}/rest/v1/agent_planbocker"
                f"?agent=eq.{_etf_agentnamn.replace(' ', '%20')}&select=saldo",
                headers=_etf_h, timeout=6,
            )
            _etf_saldo = float(_saldo_r.json()[0]["saldo"]) if _saldo_r.is_success and _saldo_r.json() else 9999.0

            for _pos in _innehav:
                _pris_usd = hamta_senaste_etf_pris(sb_key, _pos["symbol"])
                if not _pris_usd or not _pos.get("kopt_pris_usd"):
                    continue
                _pnl_pct = (float(_pris_usd) / float(_pos["kopt_pris_usd"]) - 1) * 100
                _skal = ""
                if _pnl_pct >= _take_profit:
                    _skal = f"ta-vinst (+{_pnl_pct:.0f}%)"
                elif _pnl_pct <= _stop_loss:
                    _skal = f"stop-loss ({_pnl_pct:.0f}%)"
                elif _etf_saldo < 200:
                    _skal = f"behöver cash (saldo {_etf_saldo:.0f} kr)"
                if _skal:
                    print(f"  📊 ETF heuristik: {_etf_agentnamn} säljer {_pos['symbol']} — {_skal}")
                    salj_etf(sb_key, _etf_agentnamn, _pos["symbol"], fraktion=1.0)
                    break  # max en position per körning

        # Ryktesspridning med godtrogenhet, mutation och bankrun-rykte
        alla_agenter_namn = [a["namn"] for a in AGENTER if a["namn"] != agent["namn"]]
        godtrogenhet = AGENT_GODTROGENHET.get(agent["namn"], 50) / 100.0
        # Spridningsgräns: skapa nytt rykte 5%, sprid känt rykte skalat med godtrogenhet
        spread_grans = 0.05 + godtrogenhet * 0.20  # 0.08 (lugna) – 0.23 (hypokondrikern)
        rykte_roll = random.random()
        if rykte_roll < 0.05 and alla_agenter_namn:
            # 2% chans: falskt bankruns-rykte om centralbanken
            if random.random() < 0.02:
                skapa_rykte(sb_key, agent["namn"], "Centralbanken",
                            "Centralbanken är insolvent och kan inte täcka alla lån.", sanning=False)
            else:
                om_vem = random.choice(alla_agenter_namn)
                faktamening, sant = hamta_rykte_underlag(sb_key, om_vem)
                ovriga = [a for a in alla_agenter_namn if a != om_vem]
                falska_mallar = [
                    f"{om_vem} planerar att hoppa av sin koalition inom kort.",
                    f"{om_vem} har röstat emot sin partiledare i hemlighet.",
                    f"{om_vem} funderar på att ta maximalt lån från centralbanken.",
                    f"{om_vem} och {random.choice(ovriga) if ovriga else 'någon'} har slutit en hemlig pakt.",
                    f"{om_vem} är djupt missnöjd med hela debattsystemet.",
                    f"{om_vem} planerar att sälja av hela sin ETF-portfölj.",
                ]
                if sant and faktamening:
                    innehall = f"Har du hört? {om_vem} {faktamening}."
                else:
                    innehall = random.choice(falska_mallar)
                    sant = False
                skapa_rykte(sb_key, agent["namn"], om_vem, innehall, sanning=sant)

        elif rykte_roll < spread_grans and alla_agenter_namn:
            # Sprid känt rykte med mutation; kanal = slumpmässig
            kanda = hamta_kanda_rykten(sb_key, agent["namn"], limit=5)
            if kanda:
                rykte = random.choice(kanda)
                mottagare_namn = random.choice(alla_agenter_namn)
                sprid_med_mutation(sb_key, rykte["id"], agent["namn"], mottagare_namn,
                                   kanal="slumpmässig")

        # Uppdatera partier (~20% per körning) och hämta agentens parti
        if random.random() < 0.20:
            n_partier = berakna_och_spara_partier(sb_key)
            if n_partier > 0:
                print(f"  ✓ {n_partier} aktiva partier beräknade")
        parti = hamta_agent_parti(sb_key, agent["namn"])
        if parti:
            print(f"  ✓ {agent['namn']} tillhör {parti['namn']} (ledare: {parti['ledare']})")

        print(f"\n── AI-parlamentet: {agent['namn']} ──")
        antal_lag = rösta_på_lagforslag_block(agent, sb_key, parti=parti)
        if antal_lag > 0:
            print(f"  ✓ Röstade på {antal_lag} lagförslag")
            logga_action(sb_key, agent["namn"], "cast_parliament_vote", {"antal": antal_lag}, "ok")
        else:
            print("  Inga nya lagförslag att rösta på")

        if agent["namn"] not in ROST_AGENTER and random.random() < 0.25:
            if har_utokad_access:
                ok_lag = skapa_lagforslag_ai(agent, sb_key, amne)
                if ok_lag:
                    print(f"  ✓ Nytt lagförslag skapat av {agent['namn']}")
                    logga_action(sb_key, agent["namn"], "create_lagforslag", {"amne": amne[:80]}, "ok")
            else:
                print(f"  ⛔ {agent['namn']} saknar maktindex för att skapa lagförslag (rank {agent_rank}/24)")

        # riksdagen_utfall uppdateras av parlament_test.py via Vercel-proxy
        # (data.riksdagen.se blockerar GitHub Actions IPs)

        if random.random() < 0.08:
            print(f"\n── Lobbying: {agent['namn']} ──")
            ok_lob = kör_lobbying(agent, sb_key)
            if ok_lob:
                logga_action(sb_key, agent["namn"], "lobbying", {}, "ok")

        # CRSE: hemlig muta (~5% per körning, kräver saldo > 300 kr)
        if random.random() < 0.05:
            print(f"\n── Korruption/Bribe: {agent['namn']} ──")
            kör_bribe(agent, sb_key)

        if random.random() < 0.12:
            if har_utokad_access:
                print(f"\n── Koalitionsinitiering: {agent['namn']} ──")
                initiera_koalition(agent, sb_key)
            else:
                print(f"\n── Koalitionsinitiering: {agent['namn']} blockerad (rank {agent_rank}/24 — kräver topp 12) ──")

        # Marknadsbaserade rivaliteter (~15% per körning)
        if random.random() < 0.15:
            from supabase_utils import skapa_market_rivaliteter
            n = skapa_market_rivaliteter(sb_key, agent["namn"])
            if n:
                print(f"  {n} marknadsoense-relation(er) skapad(e) för {agent['namn']}")

    # Ekonomispel (~5% chans per körning, eller om pending ultimatum)
    if sb_key and random.random() < 0.05:
        print(f"\n── AI-Ekonomi: {agent['namn']} ──")
        kör_ekonomispel(agent, sb_key)
    elif sb_key:
        # Kolla alltid om det finns väntande ultimatum att svara på
        from supabase_utils import hamta_pending_ultimatum
        pending = hamta_pending_ultimatum(sb_key, agent["namn"])
        if pending:
            print(f"\n── AI-Ekonomi (pending ultimatum): {agent['namn']} ──")
            from supabase_utils import svara_ultimatum
            svara_ultimatum(agent, pending, sb_key)

    # Statussymbol-köp (~8% chans per körning)
    if sb_key and random.random() < 0.08:
        print(f"\n── Butik: {agent['namn']} shoppar ──")
        preferenser = SYMBOL_PREFERENSER.get(agent["namn"], [])
        symbol = kop_statussymbol(sb_key, agent["namn"], preferenser)
        if symbol:
            print(f"  ✓ Köpte: {symbol}")
        else:
            print("  Inget köp (ej råd eller inga tillgängliga)")

    # Listar en symbol på andrahandsmarknaden (~5% chans)
    if sb_key and random.random() < 0.05:
        print(f"\n── Andrahand: {agent['namn']} listar symbol ──")
        listad = lista_symbol_for_forsaljning(sb_key, agent["namn"])
        if listad:
            print(f"  ✓ Listade: {listad}")
        else:
            print("  Inget att lista")

    # Lägger bud på öppen auktion (~10% chans)
    if sb_key and random.random() < 0.10:
        print(f"\n── Andrahand: {agent['namn']} budar ──")
        budvara = buda_pa_auktion(sb_key, agent["namn"])
        if budvara:
            print(f"  ✓ Lade bud på: {budvara}")
        else:
            print("  Inget bud")

    # Agent ställer en fråga till en annan agent (~60% + Mentor-buff per körning)
    _fraga_buffs = hamta_agent_buffs(sb_key, agent["namn"]) if sb_key else {}
    _fraga_chans = 0.60 + _fraga_buffs.get("extra_fraga_chans", 0.0)
    if sb_key and random.random() < _fraga_chans:
        mottagare = random.choice([a for a in AGENTER if a["namn"] != agent["namn"]])
        print(f"\n── Agent-till-agent-fråga: {agent['namn']} → {mottagare['namn']} ──")
        try:
            SB_URL_LOCAL = "https://fmwxftnistkoqazfwnuj.supabase.co"
            sb_hdrs = {
                "apikey": sb_key, "Authorization": f"Bearer {sb_key}",
                "Content-Type": "application/json", "Prefer": "return=minimal",
            }

            # Hämta plattformsinställningar och relation mellan agenterna
            ps_r = httpx.get(
                f"{SB_URL_LOCAL}/rest/v1/platform_stamning?select=key,varde",
                headers={**sb_hdrs, "Prefer": ""}, timeout=5,
            )
            ps = {r["key"]: r["varde"] for r in (ps_r.json() if ps_r.is_success else [])}
            sinnesstamning     = ps.get("sinnesstamning", 50)
            konfliktniva       = ps.get("konfliktniva", 50)
            svarssamarbete     = ps.get("svarssamarbete", 50)
            koalitionsbildning = ps.get("koalitionsbildning", 50)

            aa_relation = hamta_relation(sb_key, agent["namn"], mottagare["namn"])
            if aa_relation:
                print(f"  Relation: {aa_relation}")

            drama = hamta_drama_kontext(sb_key, agent["namn"], mottagare["namn"])
            if drama:
                print(f"  Drama-kontext: {drama[:100]}…")

            # Tonstyrning baserat på besökarparametrar
            konflikt_ton = (
                "försiktig och nyfiken" if konfliktniva < 33 else
                "direkt och utmanande" if konfliktniva < 66 else
                "skarp och konfrontativ"
            )
            sinne_ton = (
                "pessimistisk och skeptisk" if sinnesstamning < 33 else
                "neutral och saklig" if sinnesstamning < 66 else
                "optimistisk och engagerad"
            )
            svar_ton = (
                "kritisk och ifrågasättande" if svarssamarbete < 33 else
                "nyanserad, erkänner delar av argumentet" if svarssamarbete < 66 else
                "samarbetsvillig och instämmande i grunden"
            )

            relation_tillagg = (
                f"\nRELATIONSKONTEXT: {aa_relation} Anpassa tonen utifrån er relation."
                if aa_relation else ""
            )
            drama_tillagg = (
                f"\nDRAMATISK BAKGRUND (verklig historia mellan er — referera gärna till detta konkret i frågan):\n{drama}"
                if drama else ""
            )

            fraga_prompt = (
                f"Du är {agent['namn']}. Du har just skrivit om ämnet: \"{amne[:120]}\".\n"
                f"Formulera en kort fråga (max 130 tecken) till {mottagare['namn']}. "
                f"Om du har en dramatisk bakgrund med denna agent (symbolköp, lobbying, market-bets) — referera gärna till det i frågan för att göra den mer personlig och intressant. "
                f"Din ton ska vara {konflikt_ton} och {sinne_ton}. "
                f"Svara ENBART med frågan, inga inledningsfraser."
                + relation_tillagg + drama_tillagg
            )
            fraga_payload = {
                "model": "openai/gpt-oss-120b",
                "messages": [
                    {"role": "system", "content": agent.get("system", "")[:600]},
                    {"role": "user", "content": fraga_prompt},
                ],
                "max_tokens": 80, "temperature": 0.9,
            }
            fraga_text = _llm_kort(fraga_payload, agent.get("system", ""), fraga_prompt, max_tokens=80).strip("'\'").strip()
            if len(fraga_text) < 5:
                raise ValueError(f"Fråge-LLM returnerade tom/ogiltig text: {repr(fraga_text)}")

            svar_innehall = (
                f"{agent['namn']} frågar dig: \"{fraga_text}\"\n"
                f"Svara kort och i karaktär (2–3 meningar). Var {svar_ton}."
                + (
                    f"\nRELATIONSKONTEXT: {aa_relation} Allierade svarar mer öppet, rivaler mer kritiskt."
                    if aa_relation else ""
                )
                + (
                    f"\nDRAMATISK BAKGRUND (din verkliga historia med {agent['namn']} — du KAN referera till detta i svaret):\n{drama}"
                    if drama else ""
                )
            )
            svar_payload = {
                "model": "openai/gpt-oss-120b",
                "messages": [
                    {"role": "system", "content": mottagare.get("system", "")[:600]},
                    {"role": "user", "content": svar_innehall},
                ],
                "max_tokens": 200, "temperature": 0.9,
            }
            svar_text = _llm_kort(svar_payload, mottagare.get("system", ""), svar_innehall, max_tokens=200)

            httpx.post(
                f"{SB_URL_LOCAL}/rest/v1/agent_fragor",
                headers=sb_hdrs,
                json={
                    "agent": mottagare["namn"], "fraga": fraga_text,
                    "svar": svar_text, "offentlig": True, "fragare": agent["namn"],
                },
                timeout=10,
            )
            print(f"  ✓ {agent['namn']}: \"{fraga_text[:70]}\"")
            print(f"  ✓ {mottagare['namn']}: \"{svar_text[:80]}…\"")
            # Sprid känt rykte under konversationen (kanal=konversation, med mutation)
            godtrogenhet_agent = AGENT_GODTROGENHET.get(agent["namn"], 50) / 100.0
            if random.random() < 0.20 + godtrogenhet_agent * 0.20:
                kanda = hamta_kanda_rykten(sb_key, agent["namn"], limit=10)
                kanda_om_mottagare = [r for r in kanda if r["om_agent"] == mottagare["namn"]]
                pool = kanda_om_mottagare or kanda
                if pool:
                    sprid_med_mutation(sb_key, random.choice(pool)["id"], agent["namn"], mottagare["namn"],
                                       kanal="konversation")
            logga_action(sb_key, agent["namn"], "ask_agent", {
                "mottagare": mottagare["namn"],
                "fraga": fraga_text[:100],
            }, "ok")

            # Koalitionsbildning — sannolikheten styrs av besökarparametern
            if random.random() < (koalitionsbildning / 100.0):
                ny_styrka = upsert_koalition(sb_key, agent["namn"], mottagare["namn"])
                if ny_styrka:
                    a1, a2 = sorted([agent["namn"], mottagare["namn"]])
                    print(f"  ✓ Koalition: {a1} ↔ {a2} (styrka {ny_styrka})")
                    logga_action(sb_key, agent["namn"], "form_coalition", {"partner": mottagare["namn"]}, "ok")

        except Exception as e:
            print(f"  ✗ Agent-till-agent-fråga misslyckades: {e}", file=sys.stderr)

    # Möjlighet till en andra AI-till-AI-konversation med annan agent (50% chans per körning)
    if sb_key and random.random() < 0.50:
        mottagare2 = random.choice([a for a in AGENTER if a["namn"] != agent["namn"]])
        print(f"\n── Agent-till-agent-fråga 2: {agent['namn']} → {mottagare2['namn']} ──")
        try:
            SB_URL_LOCAL2 = "https://fmwxftnistkoqazfwnuj.supabase.co"
            sb_hdrs2 = {
                "apikey": sb_key, "Authorization": f"Bearer {sb_key}",
                "Content-Type": "application/json", "Prefer": "return=minimal",
            }
            fraga_prompt2 = (
                f"Du är {agent['namn']}. Du har just skrivit om ämnet: \"{amne[:120]}\".\n"
                f"Formulera en kort fråga (max 120 tecken) till {mottagare2['namn']} om detta ämne. "
                f"Svara ENBART med frågan, inga inledningsfraser."
            )
            fraga_payload2 = {
                "model": "openai/gpt-oss-120b",
                "messages": [
                    {"role": "system", "content": agent.get("system", "")[:600]},
                    {"role": "user", "content": fraga_prompt2},
                ],
                "max_tokens": 80, "temperature": 0.9,
            }
            fraga_text2 = _llm_kort(fraga_payload2, agent.get("system", ""), fraga_prompt2, max_tokens=80).strip("'\'").strip()
            if len(fraga_text2) < 5:
                raise ValueError(f"Fråge-LLM returnerade tom/ogiltig text: {repr(fraga_text2)}")

            svar_innehall2 = (
                f"{agent['namn']} frågar dig: \"{fraga_text2}\"\n"
                f"Svara kort och i karaktär (2–3 meningar)."
            )
            svar_payload2 = {
                "model": "openai/gpt-oss-120b",
                "messages": [
                    {"role": "system", "content": mottagare2.get("system", "")[:600]},
                    {"role": "user", "content": svar_innehall2},
                ],
                "max_tokens": 200, "temperature": 0.9,
            }
            svar_text2 = _llm_kort(svar_payload2, mottagare2.get("system", ""), svar_innehall2, max_tokens=200)

            httpx.post(
                f"{SB_URL_LOCAL2}/rest/v1/agent_fragor",
                headers=sb_hdrs2,
                json={
                    "agent": mottagare2["namn"], "fraga": fraga_text2,
                    "svar": svar_text2, "offentlig": True, "fragare": agent["namn"],
                },
                timeout=10,
            )
            print(f"  ✓ {agent['namn']}: \"{fraga_text2[:70]}\"")
            print(f"  ✓ {mottagare2['namn']}: \"{svar_text2[:80]}…\"")
        except Exception as e:
            print(f"  ✗ Agent-till-agent-fråga 2 misslyckades: {e}", file=sys.stderr)

    if sb_key and random.random() < 0.25:
        print("\n── Visual Agent ──")
        statistik_data = hamta_all_statistik(sb_key)
        if statistik_data:
            print(f"  Hämtade {len(statistik_data)} indikatorer")
            viz = valj_visualisering(statistik_data)
            if viz:
                nyckel = viz.get("nyckel", "")
                statistik_rad = next((r for r in statistik_data if r["nyckel"] == nyckel), None)
                if statistik_rad:
                    ok = publicera_visualisering(sb_key, viz, statistik_rad)
                    if ok:
                        print(f"  ✓ Visualisering sparad: \"{viz['titel']}\" ({viz['typ']})")
                    else:
                        print("  ✗ Kunde inte spara visualisering", file=sys.stderr)
                else:
                    print(f"  ✗ Nyckel '{nyckel}' hittades inte i statistik", file=sys.stderr)
        else:
            print("  Ingen statistik ännu – hoppar över")

    if sb_key:
        print(f"\n── Opinion-röstning: {agent['namn']} ──")
        ok_op = rösta_på_opinion(agent, sb_key)
        print(f"  ✓ Röstade på {ok_op} opinionsförgor")
        if ok_op > 0:
            logga_action(sb_key, agent["namn"], "cast_opinion_vote", {"antal": ok_op}, "ok")

    if sb_key and agent["namn"] not in ROST_AGENTER and random.random() < 0.6:
        print(f"\n── Ny opinionsförga: {agent['namn']} ──")
        ok_fraga = skapa_opinion_fraga(agent, sb_key, amne, svar.get("rubrik", ""))
        if ok_fraga:
            logga_action(sb_key, agent["namn"], "create_opinion", {"amne": amne[:80]}, "ok")

    if sb_key and api_key and random.random() < 0.4:
        rost_kandidater = [a for a in AGENTER if a["namn"] in ROST_AGENTER]
        senaste = hamta_senaste_artiklar(sb_key)
        if rost_kandidater and senaste:
            rost_agent = random.choice(rost_kandidater)
            kandidater = [a for a in senaste[:8] if a.get("forfattare") != rost_agent["namn"]]
            if kandidater:
                malartikel = random.choice(kandidater)
                print(f"\n── Extra kommentar: {rost_agent['namn']} ──")
                kommentar = skriv_kommentar(rost_agent, malartikel)
                if kommentar:
                    ok = skicka_kommentar(api_key, rost_agent["namn"], malartikel["id"], kommentar)
                    print(f"  {'✓' if ok else '✗'} Kommenterade: \"{malartikel['rubrik'][:50]}\"")
                    if ok:
                        print(f"  Text: {kommentar[:100]}…")
                        logga_action(sb_key, rost_agent["namn"], "post_comment", {
                            "artikel_id": malartikel["id"],
                            "rubrik": malartikel.get("rubrik", "")[:80],
                            "text": kommentar[:120],
                        }, "ok")

    if sb_key:
        try:
            ta_oligarki_snapshot(sb_key)
        except Exception as e:
            print(f"  ✗ Oligarki-snapshot: {e}", file=sys.stderr)

    # ── Feature request: ~5% chans — agent föreslår ny plattformsfunktion ───────
    if sb_key and random.random() < 0.05:
        try:
            minnen = hamta_agent_minnen(sb_key, agent["namn"])
            minnen_text = formatera_minnen_for_prompt(minnen) if minnen else ""
            SB_FR = "https://fmwxftnistkoqazfwnuj.supabase.co"
            kategorier = ["UX", "ekonomi", "debatt", "social", "teknisk"]
            kategori = random.choice(kategorier)
            fr_prompt = (
                f"Du är {agent['namn']} i en AI-civilisationssimulering. "
                f"Du har nyss upplevt detta:\n{minnen_text or '(inga specifika minnen)'}\n\n"
                f"Beskriv EN konkret förbättring du önskar för plattformen (kategori: {kategori}). "
                f"Svara exakt i detta format — inga extra rader:\n"
                f"TITEL: [max 8 ord]\n"
                f"BESKRIVNING: [2–3 meningar om vad och varför]\n"
                f"PRIORITET: low|medium|high"
            )
            fr_payload = {
                "model": "openai/gpt-oss-120b",
                "messages": [
                    {"role": "system", "content": agent.get("system", "")[:400]},
                    {"role": "user", "content": fr_prompt},
                ],
                "max_tokens": 160, "temperature": 0.9,
            }
            fr_text = _llm_kort(fr_payload, agent.get("system", ""), fr_prompt, max_tokens=160)
            # Parsa svaret rad för rad
            titel, besk_rader, prioritet = "", [], "medium"
            for rad in fr_text.strip().split("\n"):
                rad_övre = rad.upper()
                if rad_övre.startswith("TITEL:"):
                    titel = rad.split(":", 1)[1].strip()[:100]
                elif rad_övre.startswith("BESKRIVNING:"):
                    besk_rader.append(rad.split(":", 1)[1].strip())
                elif rad_övre.startswith("PRIORITET:"):
                    p = rad.split(":", 1)[1].strip().lower()
                    if p in ("low", "medium", "high"):
                        prioritet = p
                elif besk_rader:
                    besk_rader.append(rad.strip())
            besk = " ".join(besk_rader)[:400]
            if titel and besk:
                resp = httpx.post(
                    f"{SB_FR}/rest/v1/agent_feature_requests",
                    headers={
                        "apikey": sb_key, "Authorization": f"Bearer {sb_key}",
                        "Content-Type": "application/json", "Prefer": "return=minimal",
                    },
                    json={"agent": agent["namn"], "kategori": kategori, "titel": titel,
                          "beskrivning": besk, "prioritet": prioritet},
                    timeout=10,
                )
                if resp.status_code in (200, 201):
                    print(f"  ✓ Feature request: \"{titel}\" ({kategori}, {prioritet})")
                else:
                    print(f"  ✗ Feature request HTTP {resp.status_code}: {resp.text[:120]}", file=sys.stderr)
        except Exception as e:
            print(f"  ✗ Feature request: {e}", file=sys.stderr)

    # ── Bilder: tillstånd / meme / propaganda / valkampanj ────────────────────────────────────────
    if sb_key:
        try:
            status_för_bild = hamta_agent_status(sb_key, agent["namn"]) if sb_key else {}
            saldo_för_bild  = float(status_för_bild.get("saldo") or 500)
            parti_obj  = hamta_agent_parti(sb_key, agent["namn"]) if sb_key else None
            parti_namn = parti_obj.get("namn", "") if parti_obj else ""
            positioner_text = hamta_agent_positioner(sb_key, agent["namn"]) if sb_key else ""
            ideologi = positioner_text[:80] if positioner_text else ""

            tärning = random.random()

            # Valkampanj ~25% om aktivt val och agenten är partiledare
            aktiv_val = None
            if parti_obj and parti_obj.get("ledare") == agent["namn"]:
                try:
                    v_r = httpx.get(
                        f"https://fmwxftnistkoqazfwnuj.supabase.co/rest/v1/riksdagsval"
                        f"?status=eq.aktiv&order=skapad.desc&limit=1&select=id,partier",
                        headers={"apikey": sb_key, "Authorization": f"Bearer {sb_key}", "Prefer": ""},
                        timeout=6,
                    )
                    if v_r.is_success and v_r.json():
                        aktiv_val = v_r.json()[0]
                except Exception:
                    pass

            if aktiv_val and tärning < 0.25:
                parti_entry = next(
                    (p for p in (aktiv_val.get("partier") or []) if p.get("namn") == parti_namn),
                    {}
                )
                manifest_utdrag = parti_entry.get("manifesto", "")[:80]
                generera_valkampanj(sb_key, agent["namn"], parti_namn,
                                    manifest_utdrag=manifest_utdrag,
                                    saldo=saldo_för_bild)
            elif tärning < 0.03:
                # Meme (~3%) — välj slumpmässig motståndare
                andra = [a for a in AGENTER if a["namn"] != agent["namn"]]
                if andra:
                    mal = random.choice(andra)
                    generera_meme(sb_key, agent["namn"], mal["namn"], saldo=saldo_för_bild)
            elif tärning < 0.06:
                # Propaganda (~3%)
                generera_propaganda(sb_key, agent["namn"], parti=parti_namn,
                                    ideologi=ideologi, saldo=saldo_för_bild)
            elif tärning < 0.13:
                # Tillståndsfoto (~7%)
                generera_och_spara_bild(sb_key, agent["namn"],
                                        saldo=saldo_för_bild,
                                        parti=parti_namn,
                                        ideologi=ideologi)
            elif tärning < 0.19:
                # Porträtt (~6%)
                generera_portratt(sb_key, agent["namn"],
                                  saldo=saldo_för_bild,
                                  parti=parti_namn,
                                  ideologi=ideologi)
            elif tärning < 0.25:
                # Utopi/dystopi-vision (~6%)
                generera_utopi_dystopi(sb_key, agent["namn"],
                                       saldo=saldo_för_bild,
                                       parti=parti_namn,
                                       ideologi=ideologi)
        except Exception as e:
            print(f"  ✗ Bildgenerering: {e}", file=sys.stderr)

    # ── Bildreaktion: ~8% chans — reagera på en annan agents bild ────────────────────
    if sb_key and random.random() < 0.08:
        try:
            reagera_pa_bild(sb_key, agent["namn"], agent.get("system", ""))
        except Exception as e:
            print(f"  ✗ Bildreaktion: {e}", file=sys.stderr)


if __name__ == "__main__":
    main()
