# snackncode profile README

Read first: README.md, generate.mjs, .github/workflows/profile.yml

- Cards are animated SVGs (dark and light) drawn by `node generate.mjs` into svg/.
- The workflow refreshes contribution numbers daily (05:17 UTC) via GraphQL with GITHUB_TOKEN; data.json is the fallback.
- portrait.json is a 40x40 grid (levels 0 to 4) made from Ali's photo.
- Rules: no invented numbers (stats only from the API), no employer or customer names, British spelling, no em or en dashes, real brand logos only (simple-icons, devicon).

## Decisions
- 15/12/2026: style is GitHub contribution squares, animation builds once then holds (calm, not looping).
- Sections: header, about (git log), stack, activity, links (LinkedIn, imalimahmood.com), footer.
