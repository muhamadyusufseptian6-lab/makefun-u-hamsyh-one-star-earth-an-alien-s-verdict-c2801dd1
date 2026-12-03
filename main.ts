// One-Star Earth: An Alien's Verdict
// main.ts (Node 22, stdlib only, deterministic) writes the review to entry.txt.
// The review is a constant string: no input, no randomness, no network.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const REVIEW =
  "The hotel charges 4,000 credits a night for a mattress my third spine cannot lie on, and lists the gravity as a feature. One star; I asked the front desk to turn the planet down to half gravity and they offered me a firmer pillow instead.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), REVIEW, "utf8");
