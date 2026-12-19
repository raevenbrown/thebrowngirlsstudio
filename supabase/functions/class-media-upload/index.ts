// class-media-upload: trades a one-time pass for a link that can add ONE video to the private class-media bucket.
// Passes are made only in the database by the owner's side. It cannot read, replace or delete any video.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const say = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return say({ ok: false }, 405);
  let pass = "";
  try { pass = String((await req.json()).pass || ""); } catch (_) { /* handled below */ }
  if (!/^[0-9a-f]{64}$/.test(pass)) return say({ ok: false }, 400);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: path, error } = await db.rpc("nb__upload_slot", { p_pass: pass });
  if (error) return say({ ok: false }, 500);
  if (!path) return say({ ok: false }, 403);
  const { data, error: e2 } = await db.storage.from("class-media").createSignedUploadUrl(path);
  if (e2 || !data) return say({ ok: false }, 500);
  return say({ ok: true, url: data.signedUrl });
});
