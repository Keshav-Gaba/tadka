/**
 * Score recipe JSON files against eval/ground-truth.
 * Usage: npx tsx eval/score.ts [file.json ...] [--details]   (default: fixtures/spike1, fixtures/pipeline, fixtures/recipes)
 * Each file is either a spike fixture ({ request: { videoId }, recipe }) or a production Recipe ({ id, ... }).
 */
import fs from "node:fs";
import path from "node:path";
import { scoreRecipe, toScorable, type GroundTruth } from "../src/lib/eval/score";

const GT_DIR = "eval/ground-truth";
const gts = new Map<string, GroundTruth>();
for (const f of fs.readdirSync(GT_DIR).filter((f) => f.endsWith(".json"))) {
  const g = JSON.parse(fs.readFileSync(path.join(GT_DIR, f), "utf8")) as GroundTruth;
  gts.set(g.id.split(":")[1], g);
}

const files = process.argv.slice(2).filter((a) => !a.startsWith("--"));
if (!files.length) {
  for (const dir of ["fixtures/spike1", "fixtures/pipeline", "fixtures/recipes"]) {
    if (fs.existsSync(dir)) files.push(...fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => path.join(dir, f)));
  }
}

const pct = (x: number | null) => (x == null ? "  -  " : `${Math.round(x * 100)}%`.padStart(5));
const rows: string[] = [];
const details: string[] = [];
for (const file of files.sort()) {
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  const recipe = raw.processed?.recipe ?? raw.recipe ?? raw;
  const videoId: string | undefined = raw.request?.videoId ?? recipe?.source?.videoId ?? raw.id?.split(":")[1];
  const gt = videoId ? gts.get(videoId) : undefined;
  if (!gt || !recipe?.ingredients) continue;
  const s = scoreRecipe(gt, toScorable(recipe));
  const label = path.basename(file, ".json").replace(/--/g, " ").slice(0, 52).padEnd(52);
  const medianClip = s.clipErrors.length ? [...s.clipErrors].sort((a, b) => a - b)[Math.floor(s.clipErrors.length / 2)] : null;
  rows.push(
    `${label} | ${s.reviewed ? "rev " : "DRAFT"} | recall ${pct(s.ingredientRecall)} (${s.matched}/${s.gtIngredients}) | invented ${String(s.invented.length).padStart(2)} | est-tag ${s.unstatedTotal ? `${s.unstatedTagged}/${s.unstatedTotal}` : "-"} | steps ${pct(s.stepCoverage)} | clip<=3s ${pct(s.clipWithin3s)} (median err ${medianClip ?? "-"}s) | refusal ${s.refusalCorrect ? "ok" : "WRONG"}`,
  );
  if (s.missing.length || s.invented.length)
    details.push(`${label.trim()}\n   missing: ${s.missing.join(", ") || "-"}\n   invented: ${s.invented.map((i) => `${i.recipe} <- GT ${i.gt}`).join("; ") || "-"}`);
}
console.log(rows.join("\n"));
if (process.argv.includes("--details") || process.env.DETAILS) console.log("\n" + details.join("\n"));
console.log(`\n${rows.length} scored. DRAFT = ground truth not yet reviewed by Keshav; treat numbers as indicative only.`);
