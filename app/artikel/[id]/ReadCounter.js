"use client";
import { useEffect } from "react";

export default function ReadCounter({ artikelId }) {
  useEffect(() => {
    // One read per article per browser session (same key as the former RPC).
    try {
      const key = `read_${artikelId}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Storage can be disabled; still allow a read on this mount.
    }
    fetch("/api/lasning", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: artikelId }),
    }).catch(() => {});
  }, [artikelId]);

  return null;
}
