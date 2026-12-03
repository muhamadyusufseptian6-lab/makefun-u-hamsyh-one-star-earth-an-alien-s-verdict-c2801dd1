// test.mjs — TDD-lite checks for the One-Star Earth entry.
// One test per kit requirement; run with: node test.mjs
// Exits non-zero on any failure.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures++;
}

function runOnce(outDir) {
  return spawnSync("node", ["main.ts"], {
    cwd: dir,
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir },
    encoding: "utf8",
  });
}

// 1. main.ts exists and runs with exit 0
const out1 = mkdtempSync(join(tmpdir(), "one-star-a-"));
const out2 = mkdtempSync(join(tmpdir(), "one-star-b-"));
const r1 = runOnce(out1);
check("main.ts exits 0 (run 1)", r1.status === 0, r1.stderr.trim());
const r2 = runOnce(out2);
check("main.ts exits 0 (run 2)", r2.status === 0, r2.stderr.trim());

// 2. entry.txt written, UTF-8, 1-250 chars, not only whitespace
const text1 = readFileSync(join(out1, "entry.txt"), "utf8");
const text2 = readFileSync(join(out2, "entry.txt"), "utf8");
const chars = [...text1].length;
check("entry.txt 1-250 chars", chars >= 1 && chars <= 250, `${chars} chars`);
check("entry.txt not only whitespace", text1.trim().length > 0);

// 3. At most two sentences
const sentences = text1.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
check("at most two sentences", sentences <= 2, `${sentences} sentences`);

// 4. Determinism: two runs byte-identical
check(
  "deterministic (byte-identical)",
  Buffer.from(text1, "utf8").equals(Buffer.from(text2, "utf8")),
  `run1 sha vs run2 sha`
);

// 5. Stdlib only: no import outside node: builtins
const src = readFileSync(join(dir, "main.ts"), "utf8");
const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
const nonStd = imports.filter((i) => !i.startsWith("node:"));
check("stdlib-only imports", nonStd.length === 0, imports.join(", ") || "none");

// 6. P1 hard gate: >=1 concrete scene detail AND >=1 digit/technical term
const hasDetail = /third spine|gravity|front desk|firmer pillow|mattress/i.test(text1);
const hasDigit = /\d/.test(text1);
check("P1 concrete scene detail", hasDetail);
check("P1 digit/technical term", hasDigit);

// 7. No exclamation marks, no meta about make.fun/bounty/entry
check("no exclamation marks", !text1.includes("!"));
check(
  "no meta words",
  !/make\.fun|bounty|entry|grading|fee/i.test(text1)
);

// 8. One-star review voice: says "One star"
check('says "One star"', /one star/i.test(text1));

rmSync(out1, { recursive: true, force: true });
rmSync(out2, { recursive: true, force: true });

console.log(failures === 0 ? "ALL TESTS PASSED" : `${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
