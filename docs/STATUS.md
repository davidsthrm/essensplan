# Status

Update this file in the same pull request that changes what it says.

## Where the app stands

One family has planned its week and shopped with it since October 2026: planning on an iPad, shopping from the phones. Feature work has reached phase 18 ([HISTORY.md](HISTORY.md)). This repository is a public copy of that app with a placeholder household, the Musters; the family's own data, photos and settings are not in it.

## Known bugs and risks

- A tick that reaches the server after its note went on to the next day is lost (1 December 2026): it is stored on the note it was made on, which is not shown any more or no longer holds the line, while the line stands open on the next day's note. The device that holds such ticks says so in a cookie (`haekchen-warten`, `TICKS_WAITING_COOKIE`), and while it is set Einkauf moves no note on: opened after 21:00 with ticks made offline in the shop, the page waits until they have arrived. Another device opening Einkauf after 21:00 while the shopper's ticks still wait does move the note, and those ticks are then lost. The same was possible before for a note moved by hand or a line moved with the arrow on another device. Recommendation: let `applyDecisions` store a decision on the note the line is on now, following `shopping_list.moved_to` and a move made without `moved_with`; not built yet.
- On the board, a meal dragged within a moment of closing its pane can lift nothing or not move (7 December 2026, the drag tests of `e2e/week-board.spec.ts`, on `main` as well: three of six runs failed). Closing the pane rewrites the address, and the week the server sends back replaces the meals under the drag, which holds the old one. The tests wait for the page to settle before a drag, and one of nine runs still failed. Recommendation: let the drag find its meal by its place (`data-place`) when it lifts and lands, instead of keeping the element; not built yet.
- On the week, a fold opened in a meal's pen right after a tap on its persons closes again when the tap's answer arrives (30 November 2026, found by a browser test on a slow connection). The second tap on the fold opens it for good.
- The split by device (29 November 2026): on a phone the statistics' "Neu im Kochbuch" still links to "Alle Rezepte", which answers "Das geht am iPad oder Laptop."; and `npm run e2e:look` still photographs the review, "Alle Rezepte" and the Stichworte at a phone's size, where they are that one line now.
- Editing a recipe on `/rezepte/[id]/bearbeiten` does not mark its fields as checked.
- The tags of a batch are suggested at its end, while its page is open. A batch that was left earlier keeps recipes without tags; `npm run import:tag-recipes` catches up. A recipe typed in by hand gets no suggested tags, and its tags can only be set under "Ändern".
- New imports get no "Hauptzutat" tags: `mainIngredients()` is only called by `npm run library:main-ingredients` (see Next steps).
- A printed time often counts only the work at the stove. The tag suggestion knows that; the rule for recipes without a tag (`effortOf`) does not.
- The check of steps let a paragraph pass that the reading had split in two (one run of five). The text was complete, so nothing is lost for the cook.
- The reading sometimes writes a word the way it is usually spelled rather than as printed. Asked in the instructions to copy the letters, it did no better and split a step instead.
- A recipe whose steps run on to a page that was not photographed has the steps up to there and a doubt; the rest can be typed on `/rezepte/[id]/bearbeiten`.
- A recipe's own view of its page can miss the end of its steps where the text runs on in the next column: one of 24 views looked at. The whole page is linked below the view.
- The rest of a "Zitrone Bio" line moved to another note arrives without "Bio": a carried rest keeps its ingredient and amount, not the line's note. Keeping it needs an additive column (`shopping_manual_entry.carried_note`); left open by the audit of 24 November 2026 as optional.
- Markets close together lie on top of each other on the map until it is zoomed in.
- An errand counts as done from its last tick. Ticks are made on the device's clock and planning on the server's, so a meal planned within a minute or two of the last tick may be counted to either side.
- An upload started from a meal plans nothing when its page holds several recipes and none is named like the meal. The recipes are in the library and are planned by hand then.
- A recipe that is on a week plan cannot be deleted (foreign key). Deleting a batch whose recipes are planned therefore fails with an error instead of an explanation.
- The week's balance does not count legumes, although the brief asks for it: the import does not mark them, only two seed recipes carry the tag.
- A baking recipe without a printed servings line got whatever was entered in review, mostly "4 Portionen". "Ändern" on the recipe page sets its unit.
- Safari draws a select 25 to 28px high, whatever height is asked for: on Ziele, Rezept ändern and in the pen's sheet of "Jetzt einkaufen". The pen's sheet on a note draws its own (`.field-select`, 44px); the others can take the same class.
- `supabase/config.toml` says `minimum_password_length = 10`, the app enforces 8. Harmless unless `supabase config push` is run. Align it to 8.
- The old column `recipe.steps` is still referenced by `merge_recipes` (`supabase/migrations/20261018000100_preparation_steps.sql`); dropping it needs a non-additive migration.
- `npm audit` lists one moderate advisory, in `minimatch` inside `typescript-eslint` (a development tool, a denial of service by crafted glob patterns the linter never gets). Its fix is `typescript-estree` 8.74, one minor ahead of what `eslint-config-next` pulls in: leave it until that package moves, or run `npm audit fix` when a dependency update is due.

## Ideas

- Other families: a household of its own cannot be opened from the app yet. Before that, decide who pays for reading recipes, since every household's imports use the same API key.
- Supermarket offers for planning: no reliable and allowed source exists for EDEKA/REWE (EDEKA, REWE, Netto and Aldi's main site answer 403 at the edge; Marktguru and kaufDA/Bonial forbid automatic reading without written consent). Aldi Süd (official flyer viewer with PDF), Lidl and Kaufland (Schwarz leaflet platform) would be fine. Shelved in October 2026 unless Bonial or Marktguru give written consent; the family wants no uploads. Never scrape behind a bot wall.
- A typed entry that is already on the note asks first ("Trotzdem dazuschreiben", `alreadyListed`). From an abandoned branch (October 2026), never built.
- "Keiner daheim" skips a whole day with one tap (`nobodyHome`) instead of meal by meal. From the same abandoned branch, never built.

## Limits we accept

- The Anthropic API is billed separately from a Claude Pro subscription. The measurement scripts and the import itself need `ANTHROPIC_API_KEY` in `.env.local`.
- Which days count as workdays is fixed: Monday to Friday. A holiday is planned by hand.
- The shopping days are the same every week. For a holiday on a shopping day the errand is moved to another day by hand ("An einem anderen Tag einkaufen").
- The map tiles of the settings are fetched from tile.openstreetmap.org by the browser, as a visitor of OpenStreetMap: they show the household's area, nothing of its data. The address suggestions go through the server to Photon, a free service of Komoot without a key and with fair use; without it the field is a plain field.
- The servings on the plan change with the tap, the rest of the meal with the server's answer: for that moment the link to the recipe still opens it with the amount before the tap.
- Turning off zoom takes it from whoever needs larger writing; the household asked for it (October 2026). An iPhone home screen app made before October 2026 starts at "/": the proxy sends it on quickly, adding it to the home screen again starts at the plan directly.
- Inviting someone needs no e-mail to be sent: the link is passed on by hand. Supabase's own mail server only writes to the project's team, so mail from the app would need another one.
- What one device changes shows on the others while they are online. A phone without a connection in the shop sees the notes as they were when it last had one, with its own ticks; the counts on the tiles among the notes do not include ticks that still wait.
- A note is kept for the shop only once the device has opened the shopping notes of the running week online. The week plan, recipes and every other page are not kept.
- The test household "E2E-Test (automatisch)" and its login exist in the hosted project. `npm run e2e:teardown` removes them.
