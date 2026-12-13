/**
 * Indian units (docs/architecture.md section 8). Code, not the model.
 * 1 katori ≈ 150 ml; 1 cup = 240 ml; 1 tbsp = 15 ml = 3 tsp; 1 tsp = 5 ml.
 * Grams and counts stay as they are. Indian unit first, original in muted text.
 */

export const UNIT_ASSUMPTIONS =
  "1 katori ≈ 150 ml, 1 cup = 240 ml, 1 tbsp = 3 tsp = 15 ml. Grams and counts are as given.";

const ML: Record<string, number> = { cup: 240, tbsp: 15, tsp: 5, ml: 1, l: 1000 };

export function normaliseUnit(unit: string | null): string | null {
  if (!unit) return null;
  const u = unit.trim().toLowerCase().replace(/\.$/, "");
  if (/^(cups?|c)$/.test(u)) return "cup";
  if (/^(tbsps?|tablespoons?|tbs|tbl|table ?spoons?)$/.test(u)) return "tbsp";
  if (/^(tsps?|teaspoons?|tea ?spoons?)$/.test(u)) return "tsp";
  if (/^(ml|millilit(er|re)s?)$/.test(u)) return "ml";
  if (/^(l|lit(er|re)s?|ltrs?)$/.test(u)) return "l";
  if (/^(g|gms?|grams?|gm)$/.test(u)) return "g";
  if (/^(kg|kgs|kilograms?)$/.test(u)) return "kg";
  if (/^(katoris?|bowls?)$/.test(u)) return "katori";
  return u;
}

const FRACTIONS: Array<[number, string]> = [
  [0, ""],
  [0.25, "¼"],
  [1 / 3, "⅓"],
  [0.5, "½"],
  [2 / 3, "⅔"],
  [0.75, "¾"],
  [1, ""],
];

/** Katori amounts use quarters only (1 cup ≈ 1½ katori, as architecture.md states). 1.5 -> "1½", 0.25 -> "¼", 2 -> "2", 7.4 -> "7½" (large numbers round to halves), 250 -> "250". */
export function friendly(n: number, opts: { thirds?: boolean } = {}): string {
  if (n <= 0) return "0";
  if (n >= 20) return String(Math.round(n));
  const whole = Math.floor(n);
  const frac = n - whole;
  let best = FRACTIONS[0];
  const allowed = opts.thirds === false ? FRACTIONS.filter((f) => !f[1].match(/[⅓⅔]/)) : FRACTIONS;
  for (const f of allowed) if (Math.abs(f[0] - frac) < Math.abs(best[0] - frac)) best = f;
  if (n >= 5 && best[1] && best[1] !== "½") {
    // Above 5, quarters and thirds are false precision.
    best = frac < 0.25 ? FRACTIONS[0] : frac < 0.75 ? FRACTIONS[3] : FRACTIONS[6];
  }
  const w = best === FRACTIONS[6] ? whole + 1 : whole;
  if (!best[1]) return String(w);
  return w === 0 ? best[1] : `${w}${best[1]}`;
}

function plural(unit: string, n: number) {
  if (n <= 1 || unit === "g" || unit === "kg" || unit === "ml" || unit === "l" || unit === "tsp" || unit === "tbsp") return unit;
  return unit === "katori" ? "katori" : unit.endsWith("s") ? unit : `${unit}s`;
}

function range(qty: number, qtyMax: number | null, scale: number, thirds = true) {
  const a = friendly(qty * scale, { thirds });
  if (qtyMax == null || qtyMax <= qty) return { text: a, value: qty * scale };
  const b = friendly(qtyMax * scale, { thirds });
  return { text: a === b ? a : `${a} to ${b}`, value: qtyMax * scale };
}

export interface DisplayAmount {
  /** Primary text, Indian unit first: "1½ katori", "2 tsp", "200 g", "about 1 to 2 tsp". */
  primary: string | null;
  /** Original unit in muted text when converted: "1 cup". */
  original: string | null;
}

/**
 * Formats an amount for display, scaled. Cups become katori (cup ≥ ¼). tsp/tbsp stay spoons.
 * A vague item without a number is not scaled; the caller shows rawText instead.
 */
export function displayAmount(
  ing: { qty: number | null; qtyMax: number | null; unit: string | null; provenance: string },
  scale = 1,
): DisplayAmount {
  if (ing.qty == null) return { primary: null, original: null };
  const unit = normaliseUnit(ing.unit);
  const about = ing.provenance === "vague" || ing.provenance === "estimated" ? "about " : "";
  const r = range(ing.qty, ing.qtyMax ?? null, scale);

  if (unit === "cup" && ing.qty * scale >= 0.25) {
    const k = range((ing.qty * ML.cup) / 150, ing.qtyMax != null ? (ing.qtyMax * ML.cup) / 150 : null, scale, false);
    return { primary: `${about}${k.text} katori`, original: `${r.text} ${plural("cup", r.value)}` };
  }
  if (unit === "ml" && ing.qty * scale >= 100) {
    const k = range(ing.qty / 150, ing.qtyMax != null ? ing.qtyMax / 150 : null, scale, false);
    return { primary: `${about}${k.text} katori`, original: `${r.text} ml` };
  }
  const u = unit ? ` ${plural(unit, r.value)}` : "";
  return { primary: `${about}${r.text}${u}`, original: null };
}
