// Owner notifications are sent server-side only after a committed publication.
// Retire the old unauthenticated, client-supplied notification endpoint.
export async function POST() {
  return Response.json({ error: "Publiceringsnotiser skickas automatiskt." }, { status: 410 });
}
