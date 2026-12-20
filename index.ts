// Collision scan checks for UUIDs and IDs (typescript, single file, no dependencies)
import { readFileSync, writeFileSync } from "node:fs";

interface Finding {
  identifier: number;
  line: number;
  value: string;
  ok: boolean;
  message: string;
}

/** Same identifier in different spellings: case, braces and hyphens are not significant. */
function canonical(id: string): string {
  return id.replace(/[{}-]/g, "").toLowerCase();
}

function identifiersIn(text: string): { line: number; value: string }[] {
  const found: { line: number; value: string }[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const value = raw.trim();
    if (value !== "" && !value.startsWith("#")) found.push({ line: i + 1, value });
  });
  return found;
}

function scan(ids: { line: number; value: string }[], stop: boolean): Finding[] {
  const seen = new Map<string, number>();
  const findings: Finding[] = [];
  for (const id of ids) {
    const key = canonical(id.value);
    const n = findings.length + 1;
    const earlier = seen.get(key);
    if (earlier === undefined) {
      seen.set(key, n);
      findings.push({ identifier: n, line: id.line, value: id.value, ok: true, message: "unique" });
    } else {
      findings.push({
        identifier: n,
        line: id.line,
        value: id.value,
        ok: false,
        message: `collides with identifier=${earlier}`,
      });
      if (stop) break;
    }
  }
  return findings;
}

function show(f: Finding): string {
  return `[${f.ok ? "OK" : "FAIL"}] cecom identifier=${f.identifier} line=${f.line} ${f.value}: ${f.message}`;
}

export function run(args: string[]): number {
  const path = args[0];
  if (path === undefined) {
    console.error("cecom: no input file given");
    return 2;
  }
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    console.error(`cecom: cannot read ${path}`);
    return 2;
  }
  const findings = scan(identifiersIn(text), false);
  for (const f of findings) console.log(show(f));
  return findings.some((f) => !f.ok) ? 1 : 0;
}

if (/(^|[\\/])index\.(ts|js|mjs|cjs)$/.test(process.argv[1] ?? "")) {
  process.exitCode = run(process.argv.slice(2));
}
