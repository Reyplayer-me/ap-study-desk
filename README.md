# AP Study Desk

Four small websites that talk to each other. Each has an AI assistant that can call the others.

| Folder | Site | What it does |
|---|---|---|
| `planner/` | AP Planner | Picks 2027 AP exams, finds exams in the same session, builds a weekly study plan. Asks the desks for unit weights. |
| `math/` | AP Math Desk | Precalculus, Calculus AB and BC: unit weights and practice problems checked by code. |
| `physics/` | AP Physics Desk | Physics 1, Physics 2, Physics C: Mechanics and E&M: unit weights and practice problems. |
| `chemistry/` | AP Chemistry Desk | AP Chemistry: unit weights and practice problems. |

Each folder is a separate website. Deploy each one on its own.

## Run on your computer first

You need Node.js 18 or newer. From this folder, start each site in its own Terminal window:

```
node <path to agentify-website skill>/scripts/serve_site.mjs math --port 8082
node <path to agentify-website skill>/scripts/serve_site.mjs physics --port 8083
node <path to agentify-website skill>/scripts/serve_site.mjs chemistry --port 8084
node <path to agentify-website skill>/scripts/serve_site.mjs planner --port 8081
```

Then open http://localhost:8081. The nav bar links to the other sites.

Before you deploy, the desk addresses in `planner/config.js` must match where the desks run.

## Put it on the internet (Vercel)

Put the folders in a GitHub repo, then make four Vercel projects from it:

1. In Vercel, choose **Add New → Project** and import the repo.
2. Set **Root Directory** to one folder: `math`, then `physics`, then `chemistry`, then `planner`.
3. Leave the build settings empty. It is a static site, so no build command is needed.
4. Deploy. Repeat for the other three folders.

Deploy the three desks first, then the planner. Each folder has a `vercel.json` that lets the planner read the desks' data files.

Choose project names that match the addresses in the planner, or change the addresses first:

- `https://ap-study-desk-math.vercel.app`
- `https://ap-study-desk-physics.vercel.app`
- `https://ap-study-desk-chemistry.vercel.app`

The planner's addresses are set in `planner/config.js`, `planner/ap_planner.hocon`, `planner/agent-manifest.json` and `planner/index.html`. If your addresses differ, change them there and rebuild the planner.

## Set up the AI assistant

Each site's assistant needs a model. Open the ⚙ **AI model settings** on the site and connect a provider, or paste an API key. Your key is saved only in that browser.

## Check it works

1. Open the planner and ask it to list the AP Calculus BC units with exam weights. It should ask the math desk and show the units.
2. On a desk, click **New problem**. It should show a question with a box to type your answer. Enter the answer and click **Check**.
3. Make sure the desk shows its problem in plain text, not in LaTeX symbols like `$...$`.

Test steps 1 and 2 again after each deploy.

## Rebuilding after changes

The desks are generated from `gen/` (not included in this folder). Edit the files in each folder directly, then rebuild the planner's network file with the skill's `build_network.mjs` script, as shown in `planner/ap_planner.hocon`.

## Known gaps

- **AP Calculus AB units 2 and 3:** the College Board poster and the course page give different weights. The math desk uses the course-page weights until this is confirmed.
- **Unit weights are College Board ranges**, not guarantees. Check College Board's course pages before relying on them.
- **Exam dates** come from College Board's 2027 calendar. Students should check the start time with their school.
- **Not yet tested:** the planner's live calls to the desks, and the assistants' answers with a real model key.
