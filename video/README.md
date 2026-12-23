# GGMetric X clips (Remotion)

Short vertical (1080x1920) and square (1080x1080) clips from GGMetric data, for the X account.
Kept out of the site: this folder has its own package.json and is not part of the Next.js build.

Compositions (src/Root.tsx):
- `GradeDay-vertical` / `GradeDay-square`: our pre-launch call, then the Final Flop Score counts down and the grade
  stamp slams on. Same timing as the game page reveal (components/motion/grade-reveal-timing.ts).
- `Movers-vertical` / `Movers-square`: the week's biggest Flop Risk risers and fallers.
- `NewCall-vertical` / `NewCall-square`: a new Flop Risk call for an upcoming game.

Data comes from https://ggmetric.com/api/clips. `.github/workflows/render-clips.yml` renders new clips every Monday
(or by hand) and pushes them to the `clips` branch with a `manifest.json`. The X manager loads a clip from
`https://raw.githubusercontent.com/aboddy-ai/ggmetric/clips/<file>` straight into X's upload.

Local preview: `cd video && npm install && npm run studio`.
Local render: `node render.mjs https://ggmetric.com/api/clips out` (or a saved JSON file instead of the URL).

License: Remotion's free license covers individuals and teams of up to 3 people, including commercial use and
automated renders. Re-check https://www.remotion.dev/docs/license if more people join.
