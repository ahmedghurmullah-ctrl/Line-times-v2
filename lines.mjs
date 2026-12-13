import { getStore } from "@netlify/blobs";

const LINES = [2, 3, 4, 5, 6, 7, 8, 9, 10];

export default async (req) => {
  const store = getStore("line-time");

  if (req.method === "GET") {
    const out = {};
    await Promise.all(
      LINES.map(async (n) => {
        const v = await store.get("line-" + n, { type: "json" });
        if (v) out[n] = v;
      })
    );
    return Response.json(out, { headers: { "Cache-Control": "no-store" } });
  }

  if (req.method === "POST") {
    let body;
    try { body = await req.json(); } catch { return new Response("Bad JSON", { status: 400 }); }
    const n = Number(body.line);
    if (!LINES.includes(n)) return new Response("Bad line", { status: 400 });
    const clean = (x) => String(x ?? "").slice(0, 12);
    await store.setJSON("line-" + n, {
      start: clean(body.start),
      cases: clean(body.cases),
      updated: Date.now(),
    });
    return Response.json({ ok: true });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config = { path: "/api/lines" };
