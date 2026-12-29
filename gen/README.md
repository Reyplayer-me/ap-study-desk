# Generator for the three desks

`build_desks.py` writes the Math, Physics and Chemistry desks from one shared engine
(`shared.js.txt`), one stylesheet (`style.css.txt`) and the course data in `gen.py`.

    AGENTIFY_SKILL=/path/to/agentic-web/skills/agentify-website python3 gen/build_desks.py

It writes the `math/`, `physics/` and `chemistry/` folders next to `gen/`, replacing their
generated files, so edit the generator, not the generated files. Adding a course or a
practice topic is a change in `gen.py`. It also patches each `runtime/ui.js` with a filter
that turns LaTeX in AI replies into plain text (`delatex_patch.py`).

After a build, run `node --test tests/*.test.mjs` in each desk and the skill's
`scripts/build_network.mjs` on each `.hocon`, as shown at the top of each `.hocon` file.

## Weak spots and the planner link

`weak.js` (in `shared.js.txt`) records which topics a visitor misses, in that desk's own browser
storage. The desk's "Add these to my AP Planner plan" button opens the planner with the list in
the link (`#focus=...`). A link is used because browsers keep each site's storage apart, so the
planner cannot read a desk's storage. The planner checks every field of the link before use.
