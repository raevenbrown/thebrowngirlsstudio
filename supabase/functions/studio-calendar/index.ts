// studio-calendar: feeds the pipeline's Calendar page (pipeline.html, view=calendar).
// Owner only. Returns:
//   google: events from the studio Google Calendar, read from its private iCal address
//   promos: promo-code deadlines from public.class_promos (that table has no client read access)
// Secret (set in Supabase > Edge Functions > Secrets, never in this file):
//   GCAL_ICS_URL = Google Calendar > Settings > your calendar > "Secret address in iCal format"
// If GCAL_ICS_URL is missing, the page still works and shows a setup note.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import ICAL from "npm:ical.js@2.1.0";

const OWNER = "0963ed31-f130-4994-a18f-cd8d6e6a2529";
const ALLOWED = new Set([
  "https://raevenbrown.github.io",
  "http://localhost:8765",
  "http://127.0.0.1:8765",
]);
const MAX_DAYS = 200;
const MAX_EVENTS = 800;

function cors(origin: string | null) {
  return {
    "Access-Control-Allow-Origin": origin && ALLOWED.has(origin) ? origin : "https://raevenbrown.github.io",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Vary": "Origin",
  };
}
function json(body: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
function isDay(s: string | null) { return !!s && /^\d{4}-\d{2}-\d{2}$/.test(s); }
function pad(n: number) { return String(n).padStart(2, "0"); }
function dayOf(t: any) { return `${t.year}-${pad(t.month)}-${pad(t.day)}`; }

type Out = { title: string; start: string; end: string; allDay: boolean; location: string };

function readIcs(text: string, from: Date, to: Date): Out[] {
  const root = new ICAL.Component(ICAL.parse(text));
  for (const tz of root.getAllSubcomponents("vtimezone")) {
    try { ICAL.TimezoneService.register(tz); } catch (_) { /* already known */ }
  }
  const vevents = root.getAllSubcomponents("vevent");
  const masters = new Map<string, any>();
  const singles: any[] = [];
  for (const v of vevents) {
    if ((v.getFirstPropertyValue("status") || "").toString().toUpperCase() === "CANCELLED") continue;
    const ev = new ICAL.Event(v);
    if (v.hasProperty("recurrence-id")) continue;
    if (ev.isRecurring()) masters.set(ev.uid, ev); else singles.push(ev);
  }
  for (const v of vevents) {
    if (!v.hasProperty("recurrence-id")) continue;
    const ex = new ICAL.Event(v);
    const m = masters.get(ex.uid);
    if (m) m.relateException(ex); else singles.push(ex);
  }
  const out: Out[] = [];
  const push = (title: string, s: any, e: any, location: string) => {
    const allDay = s.isDate;
    const sj = s.toJSDate(), ej = e ? e.toJSDate() : sj;
    if (ej < from || sj > to) return;
    out.push({
      title: (title || "(no title)").slice(0, 200),
      start: allDay ? dayOf(s) : sj.toISOString(),
      end: allDay ? (e ? dayOf(e) : dayOf(s)) : ej.toISOString(),
      allDay,
      location: (location || "").slice(0, 200),
    });
  };
  for (const ev of singles) {
    if (!ev.startDate) continue;
    push(ev.summary, ev.startDate, ev.endDate, ev.location);
    if (out.length >= MAX_EVENTS) return out;
  }
  for (const ev of masters.values()) {
    const it = ev.iterator();
    let n = 0, t: any;
    while ((t = it.next()) && n++ < 3000) {
      if (t.toJSDate() > to) break;
      const d = ev.getOccurrenceDetails(t);
      if ((d.item.component.getFirstPropertyValue("status") || "").toString().toUpperCase() === "CANCELLED") continue;
      push(d.item.summary, d.startDate, d.endDate, d.item.location);
      if (out.length >= MAX_EVENTS) return out;
    }
  }
  return out;
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "GET") return json({ error: "method" }, 405, origin);

  const auth = req.headers.get("Authorization") || "";
  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const userClient = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data: u } = await userClient.auth.getUser();
  if (!u?.user || u.user.id !== OWNER) return json({ error: "owner_only" }, 403, origin);

  const q = new URL(req.url).searchParams;
  const fromS = q.get("from"), toS = q.get("to");
  if (!isDay(fromS) || !isDay(toS)) return json({ error: "from/to must be YYYY-MM-DD" }, 400, origin);
  const from = new Date(fromS + "T00:00:00Z"), to = new Date(toS + "T23:59:59Z");
  if (to < from || (to.getTime() - from.getTime()) / 86400000 > MAX_DAYS) return json({ error: "range" }, 400, origin);
  // Pad a day each side so evening events in Eastern time are not lost at the edges.
  const fromPad = new Date(from.getTime() - 86400000), toPad = new Date(to.getTime() + 86400000);

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: promoRows } = await admin.from("class_promos").select("code,label,valid_until,active").eq("active", true).not("valid_until", "is", null);
  const promos = (promoRows || []).map((p) => ({ code: p.code, label: p.label, ends: p.valid_until }));

  const ics = Deno.env.get("GCAL_ICS_URL");
  if (!ics) return json({ gcal: "not_set", google: [], promos }, 200, origin);
  try {
    const r = await fetch(ics, { headers: { Accept: "text/calendar" } });
    if (!r.ok) {
      console.log("ics status", r.status);
      return json({ gcal: "error", google: [], promos }, 200, origin);
    }
    const google = readIcs(await r.text(), fromPad, toPad);
    return json({ gcal: "ok", google, promos }, 200, origin);
  } catch (e) {
    console.log("ics parse failed", e instanceof Error ? e.name : "unknown");
    return json({ gcal: "error", google: [], promos }, 200, origin);
  }
});
