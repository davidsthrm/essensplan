# Dev notes

Essensplan replaces a handwritten weekly meal plan on the fridge and the shopping lists
written from it. The interface is German; code, comments and docs are English. This
repository is a public copy of the app one family uses: the household in tests, seed and
docs is a placeholder (the Musters), and no data of the family is in it.

## What it does

**Plan the week**

- Lunch and dinner for every day, plus coffee and cake on Sunday. A meal is one or more
  recipes, or something without one: leftovers, a cold supper, eating out.
- Weekly goals for the balance of the week (by default at least 3 vegetarian meals and
  1 fish, at most 2 each with poultry and red meat) and a count that shows how the week
  stands.
- Suggestions only when asked, each with its reasons: someone wants to cook it, it fits the
  season, it has not been cooked for a while, the week still lacks fish.
  "Plan vervollständigen" fills the open meals in one go.
- Cook extra portions for leftovers later in the week, and the week as a postcard-sized PDF.

**Shop**

- Shopping notes worked out from the plan: amounts scaled, converted and summed per
  ingredient, sorted by aisle.
- One note per errand (supermarket, market, butcher, bakery, drugstore), each on the
  household's own shopping days. A line goes on the first errand from which it keeps until
  its meal.
- Ticking works without a connection and syncs later. Lines can be bought in part, swapped
  for another product, moved to another day or shop, or marked as already at home.
- A "Merkzettel" for what ran out at home, and every note as a PDF the size of a notepad
  sheet.

**Recipes**

- Photographed cookbook pages are read by a model and checked by a second pass; anything
  read with doubt waits for a person. Recipes can also be pasted as text or typed in.
- Browse by category, season, effort, cuisine and main ingredient, a search that forgives
  typos, the cookbooks as a shelf, "Was ist noch da?" to cook from what is left.
- A cooking view with ingredients to tick off and the steps in large writing.

**Household**

- Everyone has their own account in one shared household; changes appear live on the other
  devices. Installable on iPhone and Android.

## What runs without any account

```bash
npm install
npm test               # unit, schema, RLS and acceptance tests (Postgres in-process, PGlite)
npm run typecheck
npm run lint
npm run build          # a production build needs no environment variables
npm run sample-week    # the sample week's list against its reference list
npm run seed:build     # supabase/seed.sql from supabase/seed/*.ts
```

The database tests apply every migration, the seed and the row level security policies to
an embedded Postgres, so no Docker and no Supabase project are needed for them.

## Your own keys

This repository holds no keys and no data. A clone runs on a Supabase project and an
Anthropic API key of its own:

| Variable                                            | What it is                               | Where it comes from                                                    |
| --------------------------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`                          | the project's URL                        | your Supabase project's dashboard, API settings                        |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`              | the publishable key, used in the browser | the same page, API keys                                                |
| `SUPABASE_SECRET_KEY`                               | the secret key, used on the server only  | the same page, API keys                                                |
| `ANTHROPIC_API_KEY`                                 | reads recipes from photos and text       | console.anthropic.com, API keys                                        |
| `ANTHROPIC_EXTRACT_MODEL`, `ANTHROPIC_VERIFY_MODEL` | the model IDs of the two passes          | [IMPORT.md](IMPORT.md#model-budget-and-evals) says which to start with |

They go into `.env.local` (copy `.env.example`). Every `.env*` file except the example is in
`.gitignore`, so `.env.local` is never committed; keep it that way.

## What needs a Supabase project

Every page of the running app (`npm run dev`) reads and writes a hosted Supabase project:
there is no local Supabase in this setup. Make one on the free plan, apply the migrations
and the seed (the catalog and 17 recipes written for this repository, enough to plan a
week), create the first user and give it the household; the steps are in
[DEPLOYMENT.md](DEPLOYMENT.md#first-setup-of-the-supabase-project). Then:

```bash
cp .env.example .env.local   # the project URL, its publishable and secret key
npm run db:check             # checks the project in .env.local
npm run dev                  # http://localhost:3000
```

The browser tests (`npm run e2e`) need a second project of their own, never the one in
`.env.local`, written to `.env.e2e.local`; `npm run e2e:setup` makes the test household and
its login there ([DEPLOYMENT.md](DEPLOYMENT.md#the-tests-project)). `npm run e2e:production`
runs the smoke test against a deployment: set `E2E_BASE_URL` to it.

## Commands

| Task                                                                      | Command                                               |
| ------------------------------------------------------------------------- | ----------------------------------------------------- |
| Dev server                                                                | `npm run dev`                                         |
| Unit tests (domain, schema, acceptance)                                   | `npm test`                                            |
| One test file                                                             | `npm test -- src/domain/units.test.ts`                |
| Typecheck, lint, format                                                   | `npm run typecheck`, `npm run lint`, `npm run format` |
| Print the sample week's list and compare it with its reference list       | `npm run sample-week`                                 |
| Regenerate `supabase/seed.sql` from `supabase/seed/*.ts`                  | `npm run seed:build`                                  |
| Check the Supabase project in `.env.local`                                | `npm run db:check`                                    |
| Apply new migrations to that project                                      | `npx supabase db push`                                |
| Regenerate the database types after a migration                           | `npm run db:types`                                    |
| Browser tests against the tests' own project                              | `npm run e2e`                                         |
| Create or remove the test household and its login                         | `npm run e2e:setup`, `npm run e2e:teardown`           |
| Read recipe photos without touching the database (calls the API)          | `npm run import:photo -- <photo> --book "..."`        |
| Measure a model on the five fixture recipes (calls the API)               | `npm run import:eval`                                 |
| Measure the second check pass with planted mistakes (calls the API)       | `npm run import:eval-verify`                          |
| Measure reading steps alone (calls the API)                               | `npm run import:eval-steps`                           |
| Describe a household's recipes with tags (calls the API)                  | `npm run import:tag-recipes -- "<household>"`         |
| Turn stored page photos upright and cut out each recipe (calls the API)   | `npm run import:frame-photos -- "<household>"`        |
| Steps for imported recipes, a dry run with the cost first (calls the API) | `npm run import:fill-steps -- "<household>"`          |

## What needs an Anthropic API key

Reading recipes from photos or text, and every script above that says "calls the API". Set `ANTHROPIC_API_KEY`,
`ANTHROPIC_EXTRACT_MODEL` and `ANTHROPIC_VERIFY_MODEL` in `.env.local`. The measurement
scripts (`import:eval*`) need photos of the five fixture recipes
(`tests/fixtures/sample-week/recipes.json`): print them, photograph them and put the photos in
`samples/recipes/` under the names the fixture gives.

## Docs

One file per topic in `docs/`: [ARCHITECTURE](ARCHITECTURE.md), [DESIGN](DESIGN.md),
[PLANNING](PLANNING.md), [RECIPES](RECIPES.md), [SHOPPING](SHOPPING.md),
[IMPORT](IMPORT.md), [DEVELOPMENT](DEVELOPMENT.md), [DEPLOYMENT](DEPLOYMENT.md),
[HISTORY](HISTORY.md), [STATUS](STATUS.md), and [FAMILIE](FAMILIE.md), the guide for a new
member of a household, in German.

## README images

The README's answer line comes from the family's own database, in its backup of 9 December
2026: every week from 19 October 2026 on has planned meals, 8 weeks in a row, with 106 of
their 112 lunch and dinner slots filled, from a library of 1,430 recipes. This copy holds none
of that data.

`docs/assets/demo.gif` is recorded on the tests' own project, with the seed's recipes in
place of its made-up cookbook and the test user named Alex; both come back afterwards:
`npm run e2e:look -- e2e/demo.spec.ts --project tablet-landscape`, then
`python3 docs/assets/make_demo.py`.

`python3 docs/assets/make_assets.py` redraws the hero and the sketch of the app's parts in
light and dark; the hero holds a few dishes of the invented sample week and lines of its Monday note. Text is Geist, drawn as outlines
(`docs/assets/fonts/`, SIL Open Font License 1.1). The social preview `hero-light.png` is
the light hero rendered by headless Chrome:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
  --hide-scrollbars --window-size=1280,640 \
  --screenshot=docs/assets/hero-light.png "file://$PWD/docs/assets/hero-light.svg"
```
