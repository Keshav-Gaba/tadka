import type { SafetyRuleId } from "./types";

/**
 * Fixed safety lines (docs/architecture.md section 7; D-07). The model never writes safety text.
 * Matched on the step's text plus the names of the ingredients it uses, English and Hindi keywords.
 */
export const SAFETY_LINES: Record<SafetyRuleId, string> = {
  chicken: "Cook chicken until the juices run clear and there is no pink at the thickest part.",
  meat_mutton: "Cook mince all the way through; whole pieces until tender with no pink juices.",
  fish_seafood: "Fish is done when it turns opaque and flakes easily.",
  egg: "Runny eggs are not advised for young children, pregnant women or the elderly.",
  pressure_cooker: "Let the pressure drop on its own before opening. Never force the lid.",
  hot_oil: "Keep water away from hot oil. Add wet ingredients slowly and stand back.",
  kidney_beans: "Soak rajma and boil it hard until fully soft. Undercooked rajma can make you ill.",
};

const RULES: Array<{ id: SafetyRuleId; test: (s: string) => boolean }> = [
  { id: "chicken", test: (s) => /\b(chicken|murgh|murg)\b/.test(s) },
  { id: "meat_mutton", test: (s) => /\b(mutton|lamb|goat|keema|kheema|gosht|minced meat)\b/.test(s) },
  { id: "fish_seafood", test: (s) => /\b(fish|prawns?|shrimps?|machli|machhli|jhinga|seafood)\b/.test(s) },
  {
    id: "egg",
    test: (s) =>
      /\b(eggs?|anda|ande)\b/.test(s) && /\b(runny|half[- ]?fry|half[- ]?fried|soft[- ]?boiled|sunny[- ]side|poached|mayo|mayonnaise|raw egg|undercooked)\b/.test(s),
  },
  { id: "pressure_cooker", test: (s) => /\b(pressure[- ]?cook\w*|cooker|whistles?|seeti|seetis)\b/.test(s) },
  {
    id: "hot_oil",
    test: (s) =>
      /\b(deep[- ]?fr\w*|talna|tal lo|hot oil|smoking oil|oil for (deep )?frying)\b/.test(s) ||
      (/\bfr(y|ies|ying)\b/.test(s) && /\b(heated|hot) oil\b|\boil (is )?hot\b/.test(s)),
  },
  { id: "kidney_beans", test: (s) => /\b(rajma|kidney beans?)\b/.test(s) },
];

/** Returns the rule IDs that apply to a step. `context` is the step text plus its ingredient names. */
export function safetyRulesFor(context: string): SafetyRuleId[] {
  const s = context.toLowerCase();
  return RULES.filter((r) => r.test(s)).map((r) => r.id);
}
