// Regenerates docs/ground-truth-review.md from eval/ground-truth/*.json.
// Usage: node eval/make-review-checklist.mjs
import fs from "node:fs";
const dir = "eval/ground-truth";
const fmt = (s) => (s == null ? "__:__" : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
let md = `# Ground truth review (Keshav)

How to use: open each video, tick what's right, fix what's wrong **in the JSON file** (or write corrections here and Claude will apply them). When a video is done, set \`"reviewed_by_human": true\` in its file. Unreviewed ground truth doesn't count in the eval.

What to check per video (about 5 min each):
1. **Ingredients:** is anything missing or extra? Is each amount what the creator actually says or shows? Note the creator's words for vague ones ("thoda sa").
2. **Steps:** does the list match what happens? Fill or correct each start time (M:SS) to when that step **starts on screen**.
3. **Expected outcome:** is it right? (recipe / recipe_with_video / caption_only_recipe / honest_message)

`;
for (const f of files) {
  const g = JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8"));
  md += `\n## ${g.title}  \n${g.url} · \`${f}\` · expected: **${g.expected_outcome}**${g.duration_sec ? ` · ${fmt(g.duration_sec)}` : ""}\n\n`;
  if (g.notes?.length) md += g.notes.map((n) => `> ${n}`).join("\n") + "\n\n";
  md += `- [ ] Reviewed (then set reviewed_by_human: true)\n\n**Ingredients** (source: ${[...new Set(g.ingredients.map((i) => i.where))].join(", ")})\n`;
  for (const i of g.ingredients) md += `- [ ] ${i.name}: ${i.amount ?? "none given"}\n`;
  md += `- [ ] Nothing missing\n\n**Steps** (start time on screen)\n`;
  for (const s of g.steps) md += `- [ ] ${s.n}. ${s.summary} · starts ${fmt(s.start_sec)}\n`;
  if (!g.steps.length) md += `- (caption has no method)\n`;
}
fs.writeFileSync("docs/ground-truth-review.md", md);
console.log("wrote docs/ground-truth-review.md for", files.length, "videos");
