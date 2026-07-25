# SteadyRoll website — Airtable backup capture

The quote form does two things when a visitor clicks **Send on WhatsApp** or **Email instead**:

1. **Primary:** opens WhatsApp (`wa.me/27810287374`) or their email app with the message pre‑filled.
2. **Backup:** quietly POSTs the details to `/api/quote`, which creates a **Prospects** record in Airtable — so a lead is captured even if the person never finishes sending the WhatsApp/email.

The backup runs through a **Cloudflare Pages Function** (`functions/api/quote.js`). This is required because a public web page can't hold an Airtable key safely — the key would be visible to anyone. The Function keeps it server‑side.

> The form works with or without this set up. Until you add the token, submissions still open WhatsApp/email as normal; only the Airtable backup is skipped.

---

## One‑time setup (about 5 minutes)

1. **Create an Airtable Personal Access Token**
   - Airtable → *Builder hub → Personal access tokens → Create token*.
   - Scope: **`data.records:write`** (add `data.records:read` if you want).
   - Access: the **“Toilet Paper Distribution”** base only.
   - Copy the token (starts with `pat…`). You won't see it again.

2. **Add it to Cloudflare Pages**
   - Cloudflare dashboard → your Pages project → **Settings → Environment variables**.
   - Add (for **Production** and **Preview**):
     | Name | Value |
     |---|---|
     | `AIRTABLE_TOKEN` | *your `pat…` token* (mark as **Secret / Encrypt**) |
     | `AIRTABLE_BASE` | `appaV2EfUANDzH7VW` *(optional — this is the default)* |
     | `AIRTABLE_TABLE` | `tblZJKTkwMJHVvIYg` *(optional — Prospects, the default)* |
   - **Redeploy** the site so the Function picks up the variables.

3. **Test** — submit the form on the live site, then check Airtable → Prospects for a new row with **Source = “Website quote form”**.

---

## What gets written (field mapping → Prospects)

| Form field | Airtable field | Notes |
|---|---|---|
| Business | **Company** | primary field (falls back to name if blank) |
| Your name | **Decision-Maker** | |
| Phone / WhatsApp | **Phone** | so you can call/WhatsApp back |
| Area / town | **Area** | |
| Volume + Ply + Urgency | **Why They Qualify** | captured as a short note |
| — | **Source** | “Website quote form (steadyroll.co.za)” |
| — | **Status** | **New** |
| — | **Confidence** | **High** (inbound = warm) |
| — | **Next Step** | “Follow up on website quote request …” |

A hidden honeypot field silently drops obvious bots.

---

## Salesperson workflow — move the lead through the stages

Every website enquiry lands in **Prospects** with **Status = New**. Work it by advancing the **Status** field:

**New → Contacted → In Conversation → Quoted → Won** *(→ becomes a Customer)* — or **Lost / Not Interested**.

Tips:
- Make a filtered view **“Website leads”** = `Source contains "Website quote form"`, sorted newest first, so nothing sits unactioned.
- When you send a real priced quote, create the formal **Quote (QTE‑…)** record in the Quotes table and set the Prospect to **Quoted**.
- On **Won**, convert to a **Customer** (Credit Status = Prepay for new accounts) per the operating manual.
- Log calls/messages as you go in the **Outreach Log** as usual.

---

## Prefer no Cloudflare Function?

Point `LOG_ENDPOINT` in `index.html` at a **Make.com / Zapier “Catch Hook” webhook** instead, and have that automation create the Airtable record. Same result; the webhook URL is safe to expose because it holds no Airtable credentials. The Cloudflare Function above is the recommended path since the site already deploys there.
