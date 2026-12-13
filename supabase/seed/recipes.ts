import type { Recipe, RecipeIngredient, SecondaryMeasure } from "@/domain/recipe";
import type { Unit } from "@/domain/units";

/**
 * Seed recipes: five recipes written for this repository, mapped by hand to the catalog. The
 * printed lines come from tests/fixtures/sample-week/recipes.json and stay untouched in
 * `originalText`.
 */

export type ProteinType = "red_meat" | "poultry" | "fish" | "vegetarian" | "vegan" | "none";

export interface SeedTag {
  id: string;
  name: string;
  group: string;
}

export interface SeedRecipe extends Recipe {
  /** Photo this recipe was read from, as in the fixtures. */
  sampleId: string;
  /** Title as printed. Null when it was not on the photographed page. */
  sourceTitle: string | null;
  sourceBook: string | null;
  sourcePage: number | null;
  prepMinutes: number | null;
  proteinType: ProteinType;
  tagIds: string[];
  /** A recipe with an open question stays in the review queue. */
  status: "approved" | "needs_review";
}

/** The id doubles as the tag's stable key, which the import uses to assign categories. */
export const tags: SeedTag[] = [
  { id: "hauptgericht", name: "Hauptgericht", group: "Kategorie" },
  { id: "suppe-eintopf", name: "Suppe & Eintopf", group: "Kategorie" },
  { id: "salat", name: "Salat", group: "Kategorie" },
  { id: "beilage", name: "Beilage", group: "Kategorie" },
  { id: "vesper", name: "Vesper", group: "Kategorie" },
  { id: "snack", name: "Snack & Fingerfood", group: "Kategorie" },
  { id: "dessert", name: "Dessert & Süßspeise", group: "Kategorie" },
  { id: "kuchen", name: "Kuchen & Gebäck", group: "Kategorie" },
  { id: "plaetzchen", name: "Plätzchen & Kekse", group: "Kategorie" },
  { id: "fruehstueck", name: "Frühstück", group: "Kategorie" },
  { id: "getraenk", name: "Getränk", group: "Kategorie" },
  { id: "grundrezept", name: "Soße, Dip & Grundrezept", group: "Kategorie" },
  { id: "fleisch", name: "Fleisch", group: "Ernährung" },
  { id: "fisch", name: "Fisch", group: "Ernährung" },
  { id: "vegetarisch", name: "vegetarisch", group: "Ernährung" },
  { id: "vegan", name: "vegan", group: "Ernährung" },
  // What a recipe is like beyond its category. The same list as in the migration that gives
  // these tags to the households that existed before it.
  { id: "schnell", name: "Schnell", group: "Aufwand" },
  { id: "alltag", name: "Alltagsküche", group: "Aufwand" },
  { id: "aufwendig", name: "Braucht Zeit", group: "Aufwand" },
  { id: "pasta", name: "Pasta & Nudeln", group: "Gericht" },
  { id: "reis", name: "Reis & Getreide", group: "Gericht" },
  { id: "kartoffeln", name: "Kartoffelgericht", group: "Gericht" },
  { id: "auflauf", name: "Auflauf & Gratin", group: "Gericht" },
  { id: "pizza", name: "Pizza, Quiche & Flammkuchen", group: "Gericht" },
  { id: "pfanne", name: "Pfannengericht", group: "Gericht" },
  { id: "ofen", name: "Aus dem Ofen", group: "Gericht" },
  { id: "burger", name: "Burger, Wraps & Sandwiches", group: "Gericht" },
  { id: "deutsch", name: "Deutsch & Schwäbisch", group: "Küche" },
  { id: "italienisch", name: "Italienisch", group: "Küche" },
  { id: "mediterran", name: "Mediterran", group: "Küche" },
  { id: "asiatisch", name: "Asiatisch", group: "Küche" },
  { id: "orientalisch", name: "Orientalisch", group: "Küche" },
  { id: "amerikanisch", name: "Amerikanisch & Tex-Mex", group: "Küche" },
  // What a dish is made of (`mainIngredients`), as in the migration that added the group.
  { id: "hackfleisch", name: "Hackfleisch", group: "Hauptzutat" },
  { id: "haehnchen", name: "Hähnchen & Pute", group: "Hauptzutat" },
  { id: "rind", name: "Rind & Kalb", group: "Hauptzutat" },
  { id: "schwein", name: "Schwein", group: "Hauptzutat" },
  { id: "lachs", name: "Lachs & Forelle", group: "Hauptzutat" },
  { id: "garnelen", name: "Garnelen & Meeresfrüchte", group: "Hauptzutat" },
  { id: "huelsenfruechte", name: "Hülsenfrüchte", group: "Hauptzutat" },
  { id: "tofu", name: "Tofu & Tempeh", group: "Hauptzutat" },
  { id: "pilze", name: "Pilze", group: "Hauptzutat" },
  { id: "eier", name: "Eier", group: "Hauptzutat" },
  { id: "kaese", name: "Käse", group: "Hauptzutat" },
  { id: "fruehling", name: "Frühling", group: "Saison" },
  { id: "sommer", name: "Sommer", group: "Saison" },
  { id: "herbst", name: "Herbst", group: "Saison" },
  { id: "winter", name: "Winter", group: "Saison" },
  { id: "fuer-gaeste", name: "Für Gäste", group: "Anlass" },
  { id: "fest", name: "Sonntag & Feiertag", group: "Anlass" },
  { id: "grillen", name: "Grillen", group: "Anlass" },
  { id: "mitnehmen", name: "Zum Mitnehmen", group: "Anlass" },
  { id: "weihnachten", name: "Weihnachten", group: "Anlass" },
];

interface LineExtra {
  max?: number;
  approx?: boolean;
  note?: string;
  secondary?: SecondaryMeasure;
  optional?: boolean;
  /** Index of the line this one may replace. */
  alternativeTo?: number;
}

function line(
  originalText: string,
  ingredientId: string,
  quantity: number | null = null,
  unit: Unit | null = null,
  extra: LineExtra = {},
): RecipeIngredient {
  return {
    ingredientId,
    quantity,
    quantityMax: extra.max ?? null,
    unit,
    approximate: extra.approx ?? false,
    secondary: extra.secondary ?? null,
    alternativeTo: extra.alternativeTo ?? null,
    optional: extra.optional ?? false,
    originalText,
    note: extra.note ?? null,
  };
}

// prettier-ignore
export const seedRecipes: SeedRecipe[] = [
  {
    id: "haehnchen-pilzrahm-reis",
    sampleId: "sample-1",
    title: "Hähnchenschenkel in Pilzrahm mit Reis",
    sourceTitle: "Hähnchenschenkel in Pilzrahm mit Reis",
    kind: "cookbook",
    sourceBook: null,
    sourcePage: null,
    servings: { min: 4, max: 4, unit: null },
    prepMinutes: null,
    proteinType: "poultry",
    tagIds: ["hauptgericht", "fleisch", "haehnchen", "reis"],
    status: "approved",
    ingredients: [
      line("4 Hähnchenschenkel, ohne Haut, à 250 g", "haehnchenschenkel", 4, "Stück", { note: "ohne Haut", secondary: { quantity: 250, unit: "g", scope: "perPiece" } }),
      line("250 g braune Champignons", "champignons", 250, "g", { note: "braune" }),
      line("200 g Kräuterseitlinge", "kraeuterseitlinge", 200, "g"),
      line("1 Knoblauchzehe", "knoblauch", 1, "Zehe"),
      line("250 g Langkornreis", "reis", 250, "g"),
      line("Salz, Pfeffer", "salz"),
      line("Salz, Pfeffer", "pfeffer"),
      line("2 EL Rapsöl", "rapsoel", 2, "EL"),
      line("½ TL Thymianblättchen", "thymian", 0.5, "TL"),
      line("150 ml Gemüsebrühe", "gemuesebruehe", 150, "ml"),
      line("200 ml Sahne", "sahne", 200, "ml"),
      line("1 TL edelsüßes Paprikapulver", "paprikapulver", 1, "TL", { note: "edelsüßes" }),
    ],
  },
  {
    id: "ofengemuese-feta",
    sampleId: "sample-2",
    title: "Ofengemüse mit Feta",
    sourceTitle: "Ofengemüse mit Feta",
    kind: "cookbook",
    sourceBook: null,
    sourcePage: 82,
    servings: { min: 4, max: 4, unit: null },
    prepMinutes: 45,
    proteinType: "vegetarian",
    tagIds: ["hauptgericht", "vegetarisch", "ofen", "kaese"],
    status: "approved",
    ingredients: [
      line("600 g Kartoffeln (festkochende Sorte)", "kartoffeln", 600, "g", { note: "festkochende Sorte" }),
      line("1 mittelgroße rote Zwiebel", "rote-zwiebeln", 1, "Stück", { note: "mittelgroße" }),
      line("3 EL Olivenöl", "olivenoel", 3, "EL"),
      line("¼ l milde Gemüsebrühe", "gemuesebruehe", 0.25, "l", { note: "milde" }),
      line("Salz", "salz"),
      line("schwarzer Pfeffer aus der Mühle", "pfeffer", null, null, { note: "aus der Mühle" }),
      line("1 EL frischer Rosmarin (oder 2–3 Zweige Thymian)", "rosmarin", 1, "EL", { note: "frischer" }),
      line("1 EL frischer Rosmarin (oder 2–3 Zweige Thymian)", "thymian", 2, "Zweig", { max: 3, alternativeTo: 6 }),
      line("2 kleine, feste Zucchini", "zucchini", 2, "Stück", { note: "kleine, feste" }),
      line("1 große Paprikaschote", "paprika", 1, "Stück", { note: "große" }),
      line("200 g Feta", "schafskaese", 200, "g"),
    ],
  },
  {
    id: "linsencurry",
    sampleId: "sample-3",
    title: "Linsencurry mit Karotten",
    sourceTitle: "Linsencurry mit Karotten",
    kind: "cookbook",
    sourceBook: null,
    sourcePage: 84,
    servings: { min: 4, max: 6, unit: null },
    prepMinutes: 40,
    proteinType: "vegetarian",
    tagIds: ["hauptgericht", "vegetarisch", "huelsenfruechte", "asiatisch"],
    status: "approved",
    ingredients: [
      line("250 g rote Linsen", "rote-linsen", 250, "g"),
      line("400 ml Kokosmilch", "kokosmilch", 400, "ml"),
      line("1 walnussgroßes Stück frischer Ingwer", "ingwer", 1, "Stück", { note: "walnussgroßes Stück" }),
      line("2–3 Frühlingszwiebeln", "fruehlingszwiebeln", 2, "Stück", { max: 3 }),
      line("2 El Öl", "oel", 2, "EL"),
      line("1 Knoblauchzehe", "knoblauch", 1, "Zehe"),
      line("etwa 2 EL Limettensaft", "limettensaft", 2, "EL", { approx: true }),
      line("1 ¼ l Gemüsebrühe", "gemuesebruehe", 1.25, "l"),
      line("1 getrocknete Chilischote", "getrocknete-chilischoten", 1, "Stück"),
      // The print does not say whether "(etwa 200 g)" is the total or per piece.
      line("2 Kartoffeln (etwa 200 g)", "kartoffeln", 2, "Stück", { secondary: { quantity: 200, unit: "g", scope: null } }),
      line("2 Möhren (etwa 200 g)", "karotten", 2, "Stück", { secondary: { quantity: 200, unit: "g", scope: null } }),
      line("Salz", "salz"),
      line("schwarzer Pfeffer aus der Mühle", "pfeffer", null, null, { note: "aus der Mühle" }),
      line("2 TL Currypulver", "currypulver", 2, "TL"),
      line("200 g Naturjoghurt", "naturjoghurt", 200, "g"),
    ],
  },
  {
    id: "spaghetti-bolognese",
    sampleId: "sample-4",
    // The title is on the facing page, which is not part of the photo. The household named it.
    title: "Spaghetti Bolognese",
    sourceTitle: null,
    kind: "cookbook",
    sourceBook: "Schnelle Küche",
    sourcePage: 97,
    servings: { min: 2, max: 2, unit: null },
    prepMinutes: 40,
    proteinType: "red_meat",
    tagIds: ["hauptgericht", "pasta", "fleisch", "hackfleisch", "italienisch"],
    status: "approved",
    ingredients: [
      line("Spaghetti 200 g", "spaghetti", 200, "g"),
      line("Knoblauchzehe 1", "knoblauch", 1, "Zehe"),
      line("Basilikum 4 Stängel", "basilikum", 4, "Stängel"),
      line("Tomatenmark 1½ EL", "tomatenmark", 1.5, "EL"),
      line("Hackfleisch 250 g", "hackfleisch", 250, "g"),
      line("Olivenöl 2 EL", "olivenoel", 2, "EL"),
      line("Zwiebel ½", "zwiebeln", 0.5, "Stück"),
      line("Parmesan 30 g", "parmesan", 30, "g"),
      line("Chiliflocken ¼ TL", "chiliflocken", 0.25, "TL", { optional: true }),
      line("passierte Tomaten 400 ml", "passierte-tomaten", 400, "ml"),
      line("Salz & Pfeffer", "salz"),
      line("Salz & Pfeffer", "pfeffer"),
    ],
  },
  {
    id: "apfelpfannkuchen",
    sampleId: "sample-5",
    // The title is on the facing page, which is not part of the photo. The household named it.
    title: "Apfelpfannkuchen",
    sourceTitle: null,
    kind: "cookbook",
    sourceBook: "Schnelle Küche",
    sourcePage: 88,
    servings: { min: 2, max: 2, unit: null },
    prepMinutes: 25,
    proteinType: "vegetarian",
    tagIds: ["hauptgericht", "vegetarisch", "schnell", "eier"],
    status: "approved",
    ingredients: [
      line("Vanillezucker 2 Päckchen (à 8 g)", "vanillezucker", 2, "Packung", { secondary: { quantity: 8, unit: "g", scope: "perPiece" } }),
      line("Äpfel (säuerlich) 2", "aepfel", 2, "Stück", { note: "säuerlich" }),
      line("Mehl 150 g", "mehl", 150, "g"),
      line("Milch 300 ml", "milch", 300, "ml"),
      line("Eier 2", "eier", 2, "Stück"),
      line("Butter 2 EL", "butter", 2, "EL"),
      line("Zimt & Zucker", "zimt"),
      line("Zimt & Zucker", "zucker"),
      line("Salz 1 Prise", "salz", 1, "Prise"),
    ],
  },
];

/** An everyday recipe of the seed: typed in by the household, with no photo behind it. */
export type EverydayRecipe = Omit<SeedRecipe, "sampleId">;

function everyday(
  id: string,
  title: string,
  proteinType: ProteinType,
  prepMinutes: number,
  tagIds: string[],
  ingredients: RecipeIngredient[],
): EverydayRecipe {
  return {
    id,
    title,
    sourceTitle: null,
    sourceBook: null,
    sourcePage: null,
    kind: "cookbook",
    servings: { min: 4, max: 4, unit: null },
    prepMinutes,
    proteinType,
    tagIds,
    status: "approved",
    ingredients,
  };
}

/**
 * Twelve everyday dishes, so that a new household can plan a whole week from the seed: the week
 * suggests no recipe twice. Written for this repository, ingredients only.
 */
// prettier-ignore
export const everydayRecipes: EverydayRecipe[] = [
  everyday("kartoffelsuppe", "Kartoffelsuppe", "vegetarian", 40, ["suppe-eintopf", "vegetarisch", "kartoffeln", "deutsch"], [
    line("800 g mehligkochende Kartoffeln", "kartoffeln", 800, "g"),
    line("2 Karotten", "karotten", 2, "Stück"),
    line("1 Stange Lauch", "lauch", 1, "Stange"),
    line("1 Zwiebel", "zwiebeln", 1, "Stück"),
    line("1 l Gemüsebrühe", "gemuesebruehe", 1, "l"),
    line("100 ml Sahne", "sahne", 100, "ml"),
    line("Salz, Pfeffer, Muskat", "salz"),
    line("Salz, Pfeffer, Muskat", "pfeffer"),
    line("Salz, Pfeffer, Muskat", "muskatnuss"),
  ]),
  everyday("lachs-dillkartoffeln", "Lachs mit Dillkartoffeln", "fish", 30, ["hauptgericht", "fisch", "lachs", "kartoffeln"], [
    line("4 Lachsfilets à 150 g", "lachsfilet", 4, "Stück", { secondary: { quantity: 150, unit: "g", scope: "perPiece" } }),
    line("800 g festkochende Kartoffeln", "kartoffeln", 800, "g"),
    line("1 Bund Dill", "dill", 1, "Bund"),
    line("1 Zitrone", "zitronen", 1, "Stück"),
    line("2 EL Butter", "butter", 2, "EL"),
    line("Salz, Pfeffer", "salz"),
    line("Salz, Pfeffer", "pfeffer"),
  ]),
  everyday("brokkoli-nudelauflauf", "Nudelauflauf mit Brokkoli", "vegetarian", 45, ["hauptgericht", "vegetarisch", "auflauf", "pasta", "kaese"], [
    line("400 g Penne", "nudeln", 400, "g"),
    line("1 Brokkoli", "brokkoli", 1, "Stück"),
    line("200 ml Sahne", "sahne", 200, "ml"),
    line("200 ml Milch", "milch", 200, "ml"),
    line("2 Eier", "eier", 2, "Stück"),
    line("150 g geriebener Käse", "reibekaese", 150, "g"),
    line("Salz, Pfeffer", "salz"),
    line("Salz, Pfeffer", "pfeffer"),
  ]),
  everyday("chili-con-carne", "Chili con Carne", "red_meat", 50, ["hauptgericht", "fleisch", "hackfleisch", "amerikanisch"], [
    line("500 g Rinderhackfleisch", "rinderhackfleisch", 500, "g"),
    line("2 Zwiebeln", "zwiebeln", 2, "Stück"),
    line("2 Knoblauchzehen", "knoblauch", 2, "Zehe"),
    line("1 rote Paprika", "paprika", 1, "Stück"),
    line("2 Dosen gehackte Tomaten", "gehackte-tomaten", 2, "Dose"),
    line("1 Dose Kidneybohnen", "kidneybohnen", 1, "Dose"),
    line("1 Dose Mais", "mais", 1, "Dose"),
    line("2 EL Tomatenmark", "tomatenmark", 2, "EL"),
    line("1 TL Kreuzkümmel", "kreuzkuemmel", 1, "TL"),
    line("1 TL Chiliflocken", "chiliflocken", 1, "TL"),
    line("2 EL Öl", "oel", 2, "EL"),
    line("Salz", "salz"),
  ]),
  everyday("kaesespaetzle", "Käsespätzle", "vegetarian", 30, ["hauptgericht", "vegetarisch", "kaese", "deutsch"], [
    line("1 kg frische Spätzle", "spaetzle", 1, "kg"),
    line("250 g Bergkäse", "bergkaese", 250, "g"),
    line("3 Zwiebeln", "zwiebeln", 3, "Stück"),
    line("3 EL Butter", "butter", 3, "EL"),
    line("1 Bund Schnittlauch", "schnittlauch", 1, "Bund"),
    line("Salz, Pfeffer", "salz"),
    line("Salz, Pfeffer", "pfeffer"),
  ]),
  everyday("fischstaebchen-pueree", "Fischstäbchen mit Kartoffelpüree", "fish", 30, ["hauptgericht", "fisch", "kartoffeln", "schnell"], [
    line("1 Packung Fischstäbchen", "fischstaebchen", 1, "Packung"),
    line("1 kg mehligkochende Kartoffeln", "kartoffeln", 1, "kg"),
    line("200 ml Milch", "milch", 200, "ml"),
    line("2 EL Butter", "butter", 2, "EL"),
    line("300 g Erbsen (TK)", "tk-erbsen", 300, "g"),
    line("Salz, Muskat", "salz"),
    line("Salz, Muskat", "muskatnuss"),
  ]),
  everyday("kichererbsen-curry", "Gemüsecurry mit Kichererbsen", "vegan", 35, ["hauptgericht", "vegan", "huelsenfruechte", "asiatisch", "reis"], [
    line("2 Dosen Kichererbsen", "kichererbsen", 2, "Dose"),
    line("400 ml Kokosmilch", "kokosmilch", 400, "ml"),
    line("1 Blumenkohl", "blumenkohl", 1, "Stück"),
    line("1 Süßkartoffel", "suesskartoffeln", 1, "Stück"),
    line("1 Zwiebel", "zwiebeln", 1, "Stück"),
    line("2 EL Currypulver", "currypulver", 2, "EL"),
    line("250 g Reis", "reis", 250, "g"),
    line("2 EL Öl", "oel", 2, "EL"),
    line("Salz", "salz"),
  ]),
  everyday("bratwurst-sauerkraut", "Bratwurst mit Sauerkraut und Püree", "red_meat", 35, ["hauptgericht", "fleisch", "schwein", "deutsch", "kartoffeln"], [
    line("8 Bratwürste", "bratwuerste", 8, "Stück"),
    line("500 g Sauerkraut", "sauerkraut", 500, "g"),
    line("1 kg mehligkochende Kartoffeln", "kartoffeln", 1, "kg"),
    line("200 ml Milch", "milch", 200, "ml"),
    line("2 EL Butter", "butter", 2, "EL"),
    line("1 Zwiebel", "zwiebeln", 1, "Stück"),
    line("Salz", "salz"),
  ]),
  everyday("tomatensuppe", "Tomatensuppe", "vegetarian", 30, ["suppe-eintopf", "vegetarisch", "schnell", "italienisch"], [
    line("2 Dosen gehackte Tomaten", "gehackte-tomaten", 2, "Dose"),
    line("1 Zwiebel", "zwiebeln", 1, "Stück"),
    line("1 Knoblauchzehe", "knoblauch", 1, "Zehe"),
    line("500 ml Gemüsebrühe", "gemuesebruehe", 500, "ml"),
    line("100 ml Sahne", "sahne", 100, "ml"),
    line("4 Stängel Basilikum", "basilikum", 4, "Stängel"),
    line("1 Baguette", "baguette", 1, "Stück"),
    line("2 EL Olivenöl", "olivenoel", 2, "EL"),
    line("Salz, Zucker", "salz"),
    line("Salz, Zucker", "zucker"),
  ]),
  everyday("griechischer-salat", "Griechischer Salat mit Brot", "vegetarian", 15, ["salat", "vegetarisch", "mediterran", "schnell", "kaese"], [
    line("1 Gurke", "gurken", 1, "Stück"),
    line("4 Tomaten", "tomaten", 4, "Stück"),
    line("1 grüne Paprika", "paprika", 1, "Stück"),
    line("1 rote Zwiebel", "rote-zwiebeln", 1, "Stück"),
    line("200 g Feta", "schafskaese", 200, "g"),
    line("1 Glas schwarze Oliven", "oliven", 1, "Glas"),
    line("4 EL Olivenöl", "olivenoel", 4, "EL"),
    line("1 Brot", "brot", 1, "Stück"),
    line("1 TL Oregano", "oregano", 1, "TL"),
    line("Salz", "salz"),
  ]),
  everyday("haehnchen-wraps", "Hähnchen-Wraps", "poultry", 25, ["hauptgericht", "fleisch", "haehnchen", "schnell"], [
    line("1 Packung Tortilla-Wraps", "wraps", 1, "Packung"),
    line("400 g Hähnchenbrust", "haehnchenbrust", 400, "g"),
    line("½ Eisbergsalat", "eisbergsalat", 0.5, "Stück"),
    line("2 Tomaten", "tomaten", 2, "Stück"),
    line("½ Gurke", "gurken", 0.5, "Stück"),
    line("200 g saure Sahne", "saure-sahne", 200, "g"),
    line("1 TL Paprikapulver", "paprikapulver", 1, "TL"),
    line("1 EL Öl", "oel", 1, "EL"),
    line("Salz", "salz"),
  ]),
  everyday("gemuese-quesadillas", "Gemüse-Quesadillas", "vegetarian", 20, ["hauptgericht", "vegetarisch", "kaese", "schnell"], [
    line("1 Packung Tortilla-Wraps", "wraps", 1, "Packung"),
    line("1 Dose Mais", "mais", 1, "Dose"),
    line("1 Dose Kidneybohnen", "kidneybohnen", 1, "Dose"),
    line("1 rote Paprika", "paprika", 1, "Stück"),
    line("3 Frühlingszwiebeln", "fruehlingszwiebeln", 3, "Stück"),
    line("200 g geriebener Käse", "reibekaese", 200, "g"),
    line("200 g Crème fraîche", "creme-fraiche", 200, "g"),
  ]),
];

/** Everything the seed puts into the library. */
export const libraryRecipes: EverydayRecipe[] = [...seedRecipes, ...everydayRecipes];
