# AGENTS.md — SteadyRoll

## Project

SteadyRoll (steadyroll.co.za) — bulk toilet paper distributor website + business automation. Durban, KZN.

## Architecture

- **Static site**: single `index.html` (inline CSS + JS, no build step, no framework)
- **Hosting**: Cloudflare Pages — git push deploys automatically
- **Backend**: `functions/api/quote.js` — Cloudflare Pages Function (not a Worker) for quote form → Airtable lead capture
- **No package.json, no wrangler.toml, no build tooling, no tests at project root**
- Business AI agents (HyperAgent) and Airtable config are documented in `docs/` but live externally

## Commands

There are none. Edit files and push. Cloudflare Pages handles deployment.

To preview locally, use any static file server from the repo root:
```
npx serve .
```

## Key Conventions

- `functions/` directory is Cloudflare Pages Functions — files map to URL routes (`functions/api/quote.js` → `POST /api/quote`)
- Environment variables (`AIRTABLE_TOKEN`, `AIRTABLE_BASE`, `AIRTABLE_TABLE`) are set in Cloudflare Pages dashboard, not in any config file
- The honeypot field in the quote form silently drops bots — preserve this pattern
- Airtable base: `appaV2EfUANDzH7VW` ("Toilet Paper Distribution")
- See `AIRTABLE-SETUP.md` for the full integration guide and field mapping

## Docs

- `AIRTABLE-SETUP.md` — Airtable lead capture setup and salesperson workflow
- `docs/agents/` — HyperAgent JSON exports (6 business agents: Quote Master, Fulfilment, Supply Scout, Outreach Engine, Ledger Keeper, The MD)
- `docs/agent-improvements/` — formatted/polished/SOP versions of agent documentation
- `docs/steadyroll-todo.md` — project task list
