import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

const SB_URL = "https://fmwxftnistkoqazfwnuj.supabase.co";
const SECRET = process.env.ADMIN_SECRET || process.env.NEXT_PUBLIC_ADMIN_PASSWORD;

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }

  const { pw } = body || {};
  const id = Number(body?.id);
  if (!pw || pw !== SECRET) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  if (!Number.isSafeInteger(id) || id <= 0) return NextResponse.json({ ok: false, error: "Ogiltigt id" }, { status: 400 });

  // Ingen anon-nyckel-fallback: artiklar kräver service role för DELETE
  // (RLS-härdning). Om anon-nyckeln hade fått köra vidare hade PostgREST
  // kunnat svara 2xx med noll ändrade rader (RLS avslår tyst) — routen
  // hade då rapporterat ok:true trots att INGET raderats, exakt den
  // silent-failure-bugg denna route finns till för att fixa (Codex-fynd).
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    return NextResponse.json({ ok: false, error: "Service role-nyckel saknas" }, { status: 503 });
  }
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
  };

  // Returnera den faktiskt raderade raden, inklusive parent_id för cacheinvalidering.
  const res = await fetch(`${SB_URL}/rest/v1/artiklar?id=eq.${id}&select=id,parent_id`, {
    method: "DELETE",
    headers: {
      ...headers,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
  });

  if (!res.ok) {
    const err = await res.text();
    return NextResponse.json({ ok: false, error: err }, { status: res.status });
  }

  const deleted = await res.json();
  if (!deleted?.length) return NextResponse.json({ ok: false, error: "Artikeln finns inte längre" }, { status: 404 });
  const parentId = deleted[0].parent_id;

  try {
    revalidatePath("/");
    revalidatePath("/arkiv");
    revalidatePath(`/artikel/${id}`);
    if (parentId !== null && parentId !== undefined) {
      revalidatePath(`/artikel/${parentId}`);
    }
  } catch {}

  return NextResponse.json({ ok: true });
}
