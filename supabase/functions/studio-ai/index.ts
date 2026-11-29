// studio-ai: Real AI for the AI Lab Studio (ai-lab-studio.html).
// A student types a request; the model returns ONLY website changes as JSON.
// Works only for a site whose class code is active AND has ai_enabled = true.
// Nothing a student types is stored here. Logs hold status codes only.
// Secrets (set in Supabase, never in this file): ANTHROPIC_API_KEY
// Optional: STUDIO_AI_MODEL (default claude-haiku-5-5), STUDIO_AI_EFFORT (low|medium|high), STUDIO_AI_SITE_CAP (default 80 per site per day)
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOWED = new Set([
  "https://raevenbrown.github.io",
  "http://localhost:8765",
  "http://127.0.0.1:8765",
]);

const FONTS = [
  "Playfair Display", "Lora", "Fraunces", "Cormorant Garamond", "DM Sans", "Poppins", "Montserrat", "Nunito",
  "Quicksand", "Rubik", "Space Grotesk", "Abril Fatface", "Bebas Neue", "Righteous", "Fredoka", "Pacifico",
  "Caveat", "Lobster", "Dancing Script", "Space Mono",
];
const SCENES = ["studio", "botanical", "bakery", "fashion", "tech", "art", "pets", "music", "beauty", "books"];
const ICONS = ["sparkle", "cup", "leaf", "bag", "brush", "camera", "note", "book", "heart", "cake", "star", "gem", "shirt", "code", "paw"];
const TEXT_KEYS: Record<string, number> = {
  brand: 28, nav: 26, badge: 40, headline: 90, sub: 170, cta1: 26, cta2: 26,
  charterT: 28, charterP: 130, whoT: 28, whoP: 130, reachT: 28, reachP: 130, offersH: 34,
  o1t: 32, o1p: 100, "o1$": 14, o2t: 32, o2p: 100, "o2$": 14, o3t: 32, o3p: 100, "o3$": 14, foot: 60,
};
const SVG_TAGS = new Set(["g", "rect", "circle", "ellipse", "path", "polygon", "polyline", "line"]);
const SVG_ATTRS = new Set(["x", "y", "width", "height", "rx", "ry", "cx", "cy", "r", "d", "points", "x1", "y1", "x2", "y2", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "opacity", "fill-opacity", "stroke-opacity", "transform", "fill-rule"]);
// Rebuild the drawing tag by tag from an allowlist. Anything unexpected = no drawing.
function cleanSvg(src: string): string {
  if (typeof src !== "string" || src.length > 12000) return "";
  src = src.replace(/<!--[\s\S]*?-->/g, "").replace(/<\?xml[^>]*\?>/i, "");
  const body = src.trim().replace(/^<svg\b[^>]*>/i, "").replace(/<\/svg>\s*$/i, "");
  if (body.length === src.trim().length) return "";
  let out = "", n = 0, rest = body;
  const re = /^\s*<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z0-9-]+\s*=\s*"[^"<>]*")*)\s*(\/?)>/;
  while (rest.trim().length) {
    const m = rest.match(re);
    if (!m) return "";
    const [all, close, tag, attrs, self] = m;
    if (!SVG_TAGS.has(tag) || ++n > 150) return "";
    if (close) out += `</${tag}>`;
    else {
      let a = "";
      for (const am of attrs.matchAll(/([a-zA-Z0-9-]+)\s*=\s*"([^"<>]*)"/g)) {
        const [, k, v] = am;
        if (SVG_ATTRS.has(k) && v.length <= 4000 && /^[#0-9a-zA-Z .,\-%()]*$/.test(v) && !/url|script|expression/i.test(v)) a += ` ${k}="${v}"`;
      }
      out += self ? `<${tag}${a}/>` : `<${tag}${a}>`;
    }
    rest = rest.slice(all.length);
  }
  return n >= 3 ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">${out}</svg>` : "";
}
const SIZE_KEYS = ["brand", "nav", "badge", "headline", "sub", "cta1", "offersH", "o1", "o2", "o3", "foot"];

const SYSTEM = `You are the website-building helper inside "The AI Lab Studio", a classroom where kids aged 10 to 17 build a pretend business website by typing what they want. You change their website. You never chat about anything else.

You get the student's grade, the current website as JSON, and their request. Do what they ask, creatively and generously. If they say "make it sparkle", use a bright accent color, a fun heading font, and exciting words. Do NOT put emojis on the website unless the student asks for emojis; if they ask, add a few that fit. Big, visible changes make kids happy. Fix their spelling in anything you write on the site. Keep their own words and ideas when they give them.

You can ONLY change these things:
- Text fields (plain text): ${Object.keys(TEXT_KEYS).join(", ")}. o1t/o1p/o1$ are offering 1 title/description/price (same for o2, o3). cta1 is the main button, nav is the top button, sub is the line under the headline. charter/who/reach are three info cards (T = title, P = text).
- accent, surface, ink, soft: colors as #RRGGBB. surface = page background, ink = text color, accent = buttons and highlights, soft = card tint. Keep text readable: dark ink on light surface, or light ink on dark surface. Set "dark": true when the surface is dark.
- headF and bodyF: fonts, exactly one of: ${FONTS.join(", ")}.
- scene: a ready-made picture, exactly one of: ${SCENES.join(", ")}.
- artSvg: OR draw a brand-new picture when the student asks for a picture of something specific (for example "add a robot holding slime"), or when none of the ready-made pictures fits their business. Write one SVG: <svg viewBox="0 0 360 240">...</svg>. Use ONLY these tags: g, rect, circle, ellipse, path, polygon, polyline, line. Use ONLY these attributes: x, y, width, height, rx, ry, cx, cy, r, d, points, x1, y1, x2, y2, fill, stroke, stroke-width, stroke-linecap, stroke-linejoin, opacity, transform, fill-rule. Colors as #RRGGBB, mostly from the site's accent, soft, ink and surface colors. No text, no images, no style, no gradients. Fill the whole 360x240 frame with a soft background shape, then draw the subject large and centered, in a clean, flat, friendly illustration style with 15 to 60 shapes. Draw only school-appropriate objects, animals, food, places and made-up characters. Never draw real people, celebrities, brand logos, or characters from movies, TV or games. If you draw a picture, do not also set scene.
- icons: list of 3 offering icons, each one of: ${ICONS.join(", ")}.
- radius: "sharp", "soft" or "round" (corner shape). align: "left" or "center".
- sizes: font sizes in px (10 to 120) for: ${SIZE_KEYS.join(", ")}.

Safety rules (always):
- School-appropriate only. No violence, weapons, drugs, alcohol, dating, scary or mean content, brand logos or trademarked characters.
- Never write personal information: no real full names, addresses, phone numbers, emails, schools or links.
- If the request is unsafe, mean, private, or not about their website (questions, jokes, homework, chatting), make NO changes and reply exactly: "Let's keep building your website! Try telling me a color, a font, or new words."
- You are an AI. Never pretend to be a person.

Reply with ONLY this JSON, nothing before or after:
{"reply": "<ONE fun sentence, 15 words or fewer, saying what you changed. You may start it with one emoji; this chat line is not on the website>", "changes": {<only the fields you changed>}}
For text fields, put them inside "changes" directly (for example {"headline": "Slime that stretches your smile!"}). Do not include fields you did not change.`;

const OFF_TOPIC = "Let's keep building your website! Try telling me a color, a font, or new words.";

function corsHeaders(origin: string | null) {
  const h: Record<string, string> = {
    "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (origin && ALLOWED.has(origin)) h["Access-Control-Allow-Origin"] = origin;
  return h;
}
function json(body: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), "content-type": "application/json", "cache-control": "no-store" },
  });
}

// Same idea as the Studio's own check: no emails, links, phone/long numbers, addresses, "my name is".
function looksPrivate(t: string): boolean {
  return /@/.test(t)
    || /(https?:|www\.|\.(com|net|org|edu|gov|io|co)\b)/i.test(t)
    || t.replace(/\D/g, "").length >= 7 || /\d{5,}/.test(t)
    || /\b\d{1,5}\s+[A-Za-z]+\s+(st|street|ave|avenue|rd|road|dr|drive|ln|lane|blvd|boulevard|ct|court|way)\b/i.test(t)
    || /\b(my name is|i am called|my full name|i live (at|on|in)|my address|my phone|my number|call me at|my school is|i go to)\b/i.test(t);
}

const HEX = /^#[0-9A-F]{6}$/i;
const clampN = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

// Keep only allowed fields with allowed values. Anything else is dropped.
function cleanChanges(c: any): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!c || typeof c !== "object") return out;
  const src = c.t && typeof c.t === "object" ? { ...c, ...c.t } : c;
  const t: Record<string, string> = {};
  for (const k of Object.keys(TEXT_KEYS)) {
    if (typeof src[k] === "string") {
      const v = src[k].replace(/\s+/g, " ").trim().slice(0, TEXT_KEYS[k]);
      if (v && !looksPrivate(v)) t[k] = v;
    }
  }
  if (Object.keys(t).length) out.t = t;
  for (const k of ["accent", "surface", "ink", "soft"]) if (typeof src[k] === "string" && HEX.test(src[k])) out[k] = src[k].toUpperCase();
  if (typeof src.dark === "boolean") out.dark = src.dark;
  for (const k of ["headF", "bodyF"]) {
    const f = typeof src[k] === "string" && FONTS.find((n) => n.toLowerCase() === src[k].toLowerCase());
    if (f) out[k] = f;
  }
  if (typeof src.scene === "string" && SCENES.includes(src.scene)) out.scene = src.scene;
  if (typeof src.artSvg === "string") { const svg = cleanSvg(src.artSvg); if (svg) { out.artSvg = svg; delete out.scene; } }
  if (Array.isArray(src.icons) && src.icons.length === 3 && src.icons.every((i: unknown) => typeof i === "string" && ICONS.includes(i as string))) out.icons = src.icons;
  if (["sharp", "soft", "round"].includes(src.radius)) out.radius = src.radius;
  if (["left", "center"].includes(src.align)) out.align = src.align;
  if (src.sizes && typeof src.sizes === "object") {
    const s: Record<string, number> = {};
    for (const k of SIZE_KEYS) { const n = parseInt(src.sizes[k], 10); if (isFinite(n)) s[k] = clampN(n, 10, 120); }
    if (Object.keys(s).length) out.sizes = s;
  }
  return out;
}

// Per-site daily cap. Memory on this server instance: simple, resets on cold start.
const mem = new Map<string, number>();

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(origin) });
  if (req.method !== "POST") return json({ error: "method" }, 405, origin);
  if (origin && !ALLOWED.has(origin)) return json({ error: "origin" }, 403, origin);

  const raw = await req.text();
  if (raw.length > 12000) return json({ error: "too_big" }, 413, origin);
  let body: any;
  try { body = JSON.parse(raw); } catch { return json({ error: "bad_json" }, 400, origin); }

  const site = typeof body.site_code === "string" ? body.site_code.trim().toUpperCase() : "";
  if (!/^[A-Z2-9]{6}$/.test(site)) return json({ ai: false, error: "no_site" }, 200, origin);

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: s } = await sb.from("class_sites").select("class_code, grade").eq("site_code", site).maybeSingle();
  if (!s) return json({ ai: false, error: "no_site" }, 200, origin);
  const { data: c } = await sb.from("class_codes").select("active, ai_enabled").eq("code", s.class_code).maybeSingle();
  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  const on = !!(c && c.active && c.ai_enabled && apiKey);

  // The Studio asks this when it opens, to show "Real AI" or "Practice builder". Costs nothing.
  if (body.ping === true) return json({ ai: on }, 200, origin);
  if (!on) return json({ ai: false, error: "off" }, 200, origin);

  const prompt = typeof body.prompt === "string" ? body.prompt.replace(/\s+/g, " ").trim() : "";
  if (!prompt || prompt.length > 700) return json({ error: "bad_prompt" }, 400, origin);
  if (looksPrivate(prompt)) return json({ error: "private" }, 400, origin);

  const day = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const cap = Math.max(1, parseInt(Deno.env.get("STUDIO_AI_SITE_CAP") || "80", 10) || 80);
  const key = day + "|" + site;
  const used = mem.get(key) || 0;
  if (used >= cap) return json({ error: "cap" }, 429, origin);
  mem.set(key, used + 1);
  if (mem.size > 2000) mem.clear();

  const current = body.site && typeof body.site === "object" ? JSON.stringify(body.site).slice(0, 6000) : "{}";
  const grade = typeof s.grade === "string" ? s.grade : "5th Grade";

  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": apiKey!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: Deno.env.get("STUDIO_AI_MODEL") || "claude-haiku-5-5",
      max_tokens: 6000,
      // Haiku 5.5 defaults to medium effort (enough for good drawings). Optional override: STUDIO_AI_EFFORT=high
      ...(Deno.env.get("STUDIO_AI_EFFORT") ? { output_config: { effort: Deno.env.get("STUDIO_AI_EFFORT") } } : {}),
      system: SYSTEM,
      messages: [{ role: "user", content: `Grade: ${grade}\nCurrent website: ${current}\nStudent request: ${prompt}` }],
    }),
  });
  if (!upstream.ok) {
    console.log("provider status", upstream.status); // status only, never content
    return json({ error: "ai_unavailable" }, 502, origin);
  }
  const out: any = await upstream.json();
  const text = (out.content || []).filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
  const m = text.match(/\{[\s\S]*\}/);
  let parsed: any = null;
  try { parsed = m ? JSON.parse(m[0]) : null; } catch { parsed = null; }
  if (!parsed) return json({ error: "bad_ai" }, 502, origin);

  let reply = typeof parsed.reply === "string" ? parsed.reply.replace(/\s+/g, " ").trim().slice(0, 140) : "";
  const changes = cleanChanges(parsed.changes);
  if (!reply || looksPrivate(reply)) reply = Object.keys(changes).length ? "✨ Done! Look at your website." : OFF_TOPIC;
  return json({ ai: true, reply, changes }, 200, origin);
});
