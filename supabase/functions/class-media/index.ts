// class-media: turns a one-clip pass from nb_media_pass into a video link that ends after 10 minutes.
// A pass exists only for a clip Mrs. Brown switched on for that student. Nothing else can be opened here.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://raevenbrown.github.io";
const HEAD = {
  "Access-Control-Allow-Origin": SITE,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};
const say = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: HEAD });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: HEAD });
  if (req.method !== "POST") return say({ ok: false }, 405);
  let pass = "";
  try { pass = String((await req.json()).pass || ""); } catch (_) { /* handled below */ }
  if (!/^[0-9a-f]{64}$/.test(pass)) return say({ ok: false }, 400);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: path, error } = await db.rpc("nb__media_path", { p_pass: pass });
  if (error) return say({ ok: false }, 500);
  if (!path) return say({ ok: false }, 404);
  const { data, error: e2 } = await db.storage.from("class-media").createSignedUrl(path, 600);
  if (e2 || !data) return say({ ok: false }, 500);
  return say({ ok: true, url: data.signedUrl });
});
