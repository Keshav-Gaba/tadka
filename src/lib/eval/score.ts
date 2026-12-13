/**
 * Scores an extracted recipe against hand-made ground truth (docs/test-set.md).
 * Pure functions; the CLI is eval/score.ts.
 */

export interface GroundTruth {
  id: string;
  is_recipe: boolean;
  expected_outcome?: string;
  ingredients: Array<{ name: string; amount: string | null; where: string }>;
  steps: Array<{ n: number; summary: string; start_sec: number | null }>;
  reviewed_by_human: boolean;
}

/** Minimal view of a recipe that every format (spike v0, v1+, production) maps onto. */
export interface ScorableRecipe {
  isRecipe: boolean;
  ingredients: Array<{ name: string; qty: number | null; provenance: string }>;
  steps: Array<{ title: string; text: string; clipStartSec: number | null }>;
}

const SYNONYMS: Record<string, string> = {
  jeera: "cumin", haldi: "turmeric", dhaniya: "coriander", dhania: "coriander", adrak: "ginger",
  lehsun: "garlic", lahsun: "garlic", pyaz: "onion", pyaaz: "onion", pyaj: "onion", tamatar: "tomato",
  mirch: "chilli", chili: "chilli", chilly: "chilli", chilies: "chilli", chillies: "chilli",
  shimla: "capsicum", kaju: "cashew", kishmish: "raisin", elaichi: "cardamom", rava: "semolina",
  sooji: "semolina", suji: "semolina", maida: "flour", dahi: "curd", yogurt: "curd", yoghurt: "curd",
  hing: "asafoetida", aval: "poha", gud: "jaggery", namak: "salt", tel: "oil", pani: "water",
  nariyal: "coconut", kela: "banana", paneer: "paneer", peppercorn: "pepper", peppercorns: "pepper",
  "kali": "black", capcium: "capsicum", mastard: "mustard", crumbs: "crumb", tortilla: "tortilla",
};
const STOP = new Set([
  "a", "an", "the", "and", "or", "of", "for", "to", "in", "with", "fresh", "chopped", "finely", "sliced",
  "slice", "diced", "minced", "grated", "beaten", "boiled", "soaked", "whole", "big", "large", "small",
  "medium", "optional", "made", "above", "prepared", "puree", "pureed", "paste", "powder", "seeds", "seed",
  "leaves", "leaf", "sprig", "cut", "chunks", "julienne", "peeled", "taste", "per", "as", "required",
  "masala", "gravy", "rice", "sauce", "marinade", "boiling", "second", "pan", "cooker", "tadka", "final",
  "salsa", "slurry", "kachumber", "i", "used", "low", "fat", "ke", "beej", "lal", "patta",
]);
// Words that change WHAT the ingredient is, so they must not be dropped.
const KEEP_EVEN_IF_STOP = new Set(["powder", "seeds", "seed", "paste", "leaves"]);

function stem(w: string) {
  const s = SYNONYMS[w] ?? w;
  return s.length > 4 && s.endsWith("es") ? s.slice(0, -2) : s.length > 3 && s.endsWith("s") ? s.slice(0, -1) : s;
}

export function nameTokens(name: string, { forms = true } = {}): { core: Set<string>; form: Set<string> } {
  const words = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const core = new Set<string>();
  const form = new Set<string>();
  for (const w of words) {
    if (forms && KEEP_EVEN_IF_STOP.has(w)) form.add(stem(w));
    if (!STOP.has(w)) core.add(stem(w));
  }
  return { core, form };
}

/** 0..1 similarity between a ground-truth name and a recipe name. */
export function nameSimilarity(gtName: string, recipeName: string): number {
  const g = nameTokens(gtName);
  const r = nameTokens(recipeName);
  if (!g.core.size) return 0;
  let hit = 0;
  for (const t of g.core) if (r.core.has(t)) hit++;
  let score = hit / g.core.size;
  // "coriander seeds" vs "coriander powder": same core, different form -> penalise.
  if (g.form.size && r.form.size && ![...g.form].some((f) => r.form.has(f))) score *= 0.4;
  return score;
}

const UNSTATED = /^(none given|to taste|as required|as needed|a pinch|a handful|some|thoda|a little)/i;
export function gtAmountIsStated(amount: string | null) {
  if (!amount) return false;
  if (UNSTATED.test(amount.trim())) return false;
  return /\d|½|¼|¾|⅓|⅔/.test(amount);
}

export interface Score {
  id: string;
  reviewed: boolean;
  refusalCorrect: boolean;
  ingredientRecall: number;
  matched: number;
  gtIngredients: number;
  missing: string[];
  invented: Array<{ gt: string; recipe: string }>;
  unstatedTotal: number;
  unstatedTagged: number;
  stepCoverage: number;
  clipErrors: number[];
  clipWithin3s: number | null;
}

function tokenOverlap(a: string, b: string) {
  const A = nameTokens(a, { forms: false }).core;
  const B = nameTokens(b, { forms: false }).core;
  if (!A.size) return 0;
  let hit = 0;
  for (const t of A) if (B.has(t)) hit++;
  return hit / A.size;
}

export function scoreRecipe(gt: GroundTruth, r: ScorableRecipe): Score {
  // Greedy one-to-one ingredient matching by best similarity.
  const pairs: Array<{ gi: number; ri: number; s: number }> = [];
  gt.ingredients.forEach((g, gi) =>
    r.ingredients.forEach((ing, ri) => {
      const s = nameSimilarity(g.name, ing.name);
      if (s >= 0.5) pairs.push({ gi, ri, s });
    }),
  );
  pairs.sort((a, b) => b.s - a.s);
  const usedG = new Set<number>();
  const usedR = new Set<number>();
  const match = new Map<number, number>();
  for (const p of pairs) {
    if (usedG.has(p.gi) || usedR.has(p.ri)) continue;
    usedG.add(p.gi);
    usedR.add(p.ri);
    match.set(p.gi, p.ri);
  }

  const invented: Score["invented"] = [];
  let unstatedTotal = 0;
  let unstatedTagged = 0;
  for (const [gi, ri] of match) {
    const g = gt.ingredients[gi];
    const ing = r.ingredients[ri];
    if (!gtAmountIsStated(g.amount)) {
      unstatedTotal++;
      const tagged = ing.provenance === "estimated" || ing.provenance === "vague";
      if (tagged) unstatedTagged++;
      else if (ing.qty != null) invented.push({ gt: `${g.name} (${g.amount ?? "none"})`, recipe: `${ing.name} = ${ing.qty} [${ing.provenance}]` });
    }
  }

  // Steps: covered if some recipe step's title+text overlaps the GT summary.
  let covered = 0;
  const clipErrors: number[] = [];
  for (const g of gt.steps) {
    let best = -1;
    let bestScore = 0;
    r.steps.forEach((s, i) => {
      const o = tokenOverlap(g.summary, `${s.title} ${s.text}`);
      if (o > bestScore) {
        bestScore = o;
        best = i;
      }
    });
    if (bestScore >= 0.34) {
      covered++;
      const start = r.steps[best].clipStartSec;
      if (g.start_sec != null && start != null) clipErrors.push(Math.abs(start - g.start_sec));
    }
  }

  return {
    id: gt.id,
    reviewed: gt.reviewed_by_human,
    refusalCorrect: gt.is_recipe === r.isRecipe,
    ingredientRecall: gt.ingredients.length ? match.size / gt.ingredients.length : 1,
    matched: match.size,
    gtIngredients: gt.ingredients.length,
    missing: gt.ingredients.filter((_, gi) => !match.has(gi)).map((g) => g.name),
    invented,
    unstatedTotal,
    unstatedTagged,
    stepCoverage: gt.steps.length ? covered / gt.steps.length : 1,
    clipErrors,
    clipWithin3s: clipErrors.length ? clipErrors.filter((e) => e <= 3).length / clipErrors.length : null,
  };
}

/** Accepts spike fixtures (v0 numeric seconds, v1+ "M:SS") and production recipes. */
export function toScorable(raw: unknown): ScorableRecipe {
  const r = raw as {
    isRecipe: boolean;
    ingredients: Array<{ name: string; qty: number | null; provenance: string }>;
    steps: Array<{
      title: string;
      text: string;
      clip: { startSec?: number; start?: string } | null;
    }>;
  };
  const toSec = (c: { startSec?: number; start?: string } | null) => {
    if (!c) return null;
    if (typeof c.startSec === "number") return c.startSec;
    if (typeof c.start === "string") {
      const [m, s] = c.start.split(":").map(Number);
      return m * 60 + s;
    }
    return null;
  };
  return {
    isRecipe: r.isRecipe,
    ingredients: r.ingredients.map((i) => ({ name: i.name, qty: i.qty, provenance: i.provenance })),
    steps: r.steps.map((s) => ({ title: s.title, text: s.text, clipStartSec: toSec(s.clip) })),
  };
}
