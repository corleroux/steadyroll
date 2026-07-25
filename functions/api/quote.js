/**
 * Cloudflare Pages Function — POST /api/quote
 * Logs a website quote request to Airtable "Prospects" as a backup capture,
 * so leads are never lost even if the WhatsApp/email hand-off isn't completed.
 *
 * Set these in Cloudflare Pages → Settings → Environment variables (Production + Preview):
 *   AIRTABLE_TOKEN  (required)  Airtable Personal Access Token, scope data.records:write on the base
 *   AIRTABLE_BASE   (optional)  defaults to appaV2EfUANDzH7VW  ("Toilet Paper Distribution")
 *   AIRTABLE_TABLE  (optional)  defaults to tblZJKTkwMJHVvIYg  (Prospects)
 *
 * The token is only ever read here on the server — it is NEVER sent to the browser.
 */

const DEFAULT_BASE = "appaV2EfUANDzH7VW";
const DEFAULT_TABLE = "tblZJKTkwMJHVvIYg"; // Prospects

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
  });

const clean = (x, n = 200) => (x == null ? "" : String(x)).trim().slice(0, n);

export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

export async function onRequestPost({ request, env }) {
  let data;
  try { data = await request.json(); } catch { return json({ ok: false, error: "bad json" }, 400); }

  // Honeypot — silently accept & drop obvious bots.
  if (clean(data.website)) return json({ ok: true, skipped: "bot" });

  const name = clean(data.name, 120);
  const business = clean(data.business, 160);
  const phone = clean(data.phone, 40);
  const volume = clean(data.volume, 60);
  const ply = clean(data.ply, 60);
  const urgency = clean(data.urgency, 60);
  const area = clean(data.area, 120);

  if (!name && !business) return json({ ok: false, error: "missing name/business" }, 400);

  // Not configured yet? Don't break the visitor's flow — they still have WhatsApp/email.
  if (!env.AIRTABLE_TOKEN) return json({ ok: false, error: "airtable not configured" });

  const base = env.AIRTABLE_BASE || DEFAULT_BASE;
  const table = env.AIRTABLE_TABLE || DEFAULT_TABLE;

  const details =
    "Website quote request (steadyroll.co.za)\n" +
    "Volume/month: " + (volume || "—") + "\n" +
    "Preferred ply: " + (ply || "—") + "\n" +
    "Needed: " + (urgency || "—");

  const fields = {
    "Company": business || name,
    "Decision-Maker": name,
    "Phone": phone,
    "Area": area,
    "Source": "Website quote form (steadyroll.co.za)",
    "Status": "New",
    "Confidence": "High",
    "Why They Qualify": details,
    "Next Step": "Follow up on website quote request" + (urgency ? " — " + urgency : ""),
  };

  try {
    const res = await fetch(
      "https://api.airtable.com/v0/" + base + "/" + encodeURIComponent(table),
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + env.AIRTABLE_TOKEN,
          "Content-Type": "application/json",
        },
        // typecast lets Airtable accept select values by name safely
        body: JSON.stringify({ records: [{ fields }], typecast: true }),
      }
    );
    if (!res.ok) {
      const detail = (await res.text()).slice(0, 400);
      return json({ ok: false, error: "airtable " + res.status, detail });
    }
    const out = await res.json();
    const id = out && out.records && out.records[0] && out.records[0].id;
    return json({ ok: true, id: id || null });
  } catch (e) {
    return json({ ok: false, error: String(e).slice(0, 200) });
  }
}
