import dalTadka from "@/data/samples/yHLSvkxrKg0.json";
import kadhaiPaneer from "@/data/samples/nRPmoioNisI.json";
import onionSnacks from "@/data/samples/6RWfDDn0VYo.json";
import { Recipe } from "./types";

/**
 * Sample recipes bundled with the app (real pipeline output, prompt v3, 14 Dec 2026).
 * They work with no Redis and no AI call, so a first-time visitor and the panel can try instantly.
 */
export const SAMPLES: Recipe[] = [dalTadka, kadhaiPaneer, onionSnacks].map((r) => Recipe.parse(r));
export const SAMPLE_BY_ID = new Map(SAMPLES.map((r) => [r.id, r]));
