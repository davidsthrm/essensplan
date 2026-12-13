<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-dark.svg">
  <img alt="A week of meals on a board becomes one shopping list." src="docs/assets/hero-light.svg">
</picture>

## essensplan

**can a family plan a week of meals in five minutes?**<br>
all about planning, shopping and one fridge.

<img alt="On an iPad, one tap fills an empty week with 14 meals, then the week's supermarket list opens." src="docs/assets/demo.gif" width="720">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/system-dark.svg">
  <img alt="Sketch of the app's parts. Cookbook photos become recipes in a library. The library suggests meals for the week board. The board, minus what is at home and plus what ran out, becomes one shopping note per errand. In the shop phones tick lines off, and what was not bought moves to a later note. The household shares all of it live, and statistics show how it eats and shops." src="docs/assets/system-light.svg">
</picture>

A family plans lunch and dinner for the week on an iPad, from its own library of recipes.
The app turns the plan into shopping notes: amounts scaled to who is at the table, without
what is usually at home, summed and sorted by the sections of the shop, one note per errand
on the household's own shopping days. In the shop the phones tick lines off, also without a
connection. Recipes come from photos of cookbook pages, read by Claude and checked in a
second pass. The app itself is in German.

**answer:** a family has planned every week with it since October 2026.

<sub>a public copy with a placeholder household<br>
next.js 16, typescript, supabase, tailwind, claude api, vitest, playwright<br>
bring your own supabase and anthropic keys, see [docs/dev.md](docs/dev.md)<br>
map data © OpenStreetMap contributors, font OFL, details in [NOTICE.md](NOTICE.md)</sub>
