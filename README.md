# Iron Forge

Workout logger, health log, recipes, meal plan, pantry and shopping list in one
installable app. Combines the former IronLog and MealPlanner apps. Vanilla JS,
no build step, data lives in `localStorage`.

## Code layout

Plain scripts sharing one global scope, loaded in this order:

- `shared.js`: storage, icons, dates, toasts, dialogs, image resizing
- `fitness.js`: workouts, health log, goals, muscle map, leaderboard, wagers
- `meals.js`: recipes, plan, pantry, shopping, Kroger, sync, push, settings
- `app.js`: navigation, home, theme, backup, startup

Storage keys keep their original `ironlog_*` and `mealplanner_*` names so existing
data keeps working. When adding a file to the app, also add it to `SHELL` in `sw.js`.

## Run locally

```bash
npm install
npm run local        # http://localhost:3000, mirrors the Netlify functions via server.js
# or
npm run dev           # netlify dev
```

## Deploy (Netlify)

Connect the repo in the Netlify dashboard — `netlify.toml` handles build/redirects, no config needed.
Set these env vars in the site settings (see `.env.example`):

- `KROGER_CLIENT_ID` / `KROGER_CLIENT_SECRET` / `KROGER_REDIRECT_URI` — from developer.kroger.com (scopes: `product.compact`, `cart.basic:write`); redirect URI must match exactly

Data lives in `localStorage`. Recipes, pantry, plan and shopping list can also sync between devices through Netlify Blobs (no extra setup): enter the same sync code on each device in Settings. Edits from several devices are merged item by item. The code is not a password: anyone who has it can read or overwrite that data. Sync needs a Netlify deploy or `netlify dev`; it won't work under `npm run local`.

Workouts and health data are never synced. Use Settings → Backup to move them between devices; it also imports backup files from the old IronLog and MealPlanner apps. With a family code set, the leaderboard shares name, score and workout summaries (not body stats, food or photos) through Firebase.

Recipe import only supports sites that publish embedded structured data (schema.org `Recipe` JSON-LD) — most major recipe sites do. Sites without it need the recipe added manually for now; an AI fallback (Claude API) may come later.
