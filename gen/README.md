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
