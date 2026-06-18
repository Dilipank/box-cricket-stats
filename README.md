# Box Cricket Stats

Weekend box cricket analytics for your league — track players, scorecards, and leaderboards across ~40 players and 8 games per session.

## Stack

- **Next.js** (App Router) + TypeScript
- **SQLite** (file-backed at `data/cricket.db`)
- **Drizzle ORM**
- **Tailwind CSS** + shadcn/ui
- **Zod** for validation

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### First-time setup

1. Go to **Players** — add your squad (~40 players).
2. Create a **weekend session** for each match day.
3. Use **Add scorecard** after each game.
4. Check **Leaderboards** for MVP, batting, bowling, and fielding stats.

## Stats included

- **Batting:** runs, strike rate, average, 4s, 6s, ducks
- **Bowling:** wickets, economy, average, maidens
- **Fielding:** catches, run-outs, direct hits
- **MVP:** composite points from batting + bowling + fielding

Filter leaderboards by weekend session or view full-season standings.

## Database

SQLite database is created automatically at `data/cricket.db` on first run.

```bash
npm run db:push    # sync schema via Drizzle Kit
npm run db:generate
```

## Deploy (Railway)

1. Push to GitHub.
2. Create a Railway project from the repo.
3. Set start command: `npm run build && npm run start`
4. Mount a volume at `/app/data` so the SQLite file persists across deploys.

## Project structure

```text
src/
  app/           # pages and API routes
  components/    # UI components and forms
  db/            # Drizzle schema and SQLite connection
  lib/           # queries, stats helpers, validations
data/
  cricket.db     # SQLite database (gitignored)
```
