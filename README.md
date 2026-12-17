# AP Study Desk (Open Agentic Web Challenge entry)

Three small agentic websites on three origins that call each other:

- `planner/` AP Planner: picks 2027 AP exams, finds exams in the same session, builds a weekly plan.
  Its assistant asks the two desks for unit weights, after the visitor agrees.
- `calculus/` AP Calculus Desk (AB and BC): unit weights and original problems.
- `physics1/` AP Physics 1 Desk: unit weights and original problems.

Code computes every answer and every date check. The model explains and sets up the page.

## Test (each folder)
    node --test "tests/*.test.mjs"

## Run all three here
    S=<path to>/agentic-web/skills/agentify-website/scripts
    node $S/serve_site.mjs planner --port 8081 &
    node $S/serve_site.mjs calculus --port 8082 &
    node $S/serve_site.mjs physics1 --port 8083 &
Open http://localhost:8081/ and add your own LLM key in the settings panel.

## Publish
1. Put each folder on its own static host so each has its own origin (Cloudflare Pages, Netlify or Vercel).
   Serve them over HTTPS with the headers in the skill's `references/bundle_and_hosting.md`
   (CORS `*` on the manifest, network, links.json, agent-mcp.json and `.well-known/*`;
   the sandbox worker's Content-Security-Policy; no X-Frame-Options on `bridge/`).
2. Run `./set_urls.sh <calculus https URL> <physics https URL> <skill folder> <planner https URL>`,
   then re-publish `planner/`.
3. Check each public URL with `check_partner.mjs`.

Sources: College Board AP exam dates and course pages (linked in each site's footer).
Not affiliated with College Board. Practice problems are original.
