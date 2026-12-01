# ggmetric

Flop-risk scores for games, based on the studio making them.

Suggested GitHub repository name: `ggmetric`

Suggested GitHub description: Flop-risk scores for games, based on the studio making them.

## Removed or left out

- Git history and remotes. The export is a file copy, not a clone.
- `.env` and `.env.local`. Neither file was in the source tree. `.gitignore` keeps them out.
- API keys, tokens, and production passwords. A search of the source found none to replace.
- Personal emails and phone numbers. None were in the source.
- One Firefly files and client work. None were in this tree.
- The private case-file folder path in `db/import-case-files.ts`. It now defaults to `./case-files`.
- Studio case-file HTML. Those files live outside this repository and were not copied.
- The live Postgres database. Scores on a running site are not in this zip. `npm run db:reset` loads the starter seed only.
- `node_modules` and `.next`. Install and build them locally.
- Production server addresses. The only hosts left are local `127.0.0.1` defaults.

## Left in on purpose

- The local Docker password `ggmetric` in `docker-compose.yml`, `.env.example`, and the local database fallbacks. It is the documented dev placeholder, not a production secret.
- Official game covers and studio marks under `public/`.
- The app source, tests, and `package-lock.json`, unchanged apart from the case-file path above.
