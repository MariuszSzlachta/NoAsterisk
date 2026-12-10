import { spawnSync } from "node:child_process";
import { checks } from "./checks.mjs";
import { repositoryRoot, validateCoverage } from "./check-policy-coverage.mjs";

const args = process.argv.slice(2);
const sourceIndex = args.indexOf("--source");
const requested = sourceIndex >= 0 ? args[sourceIndex + 1] : undefined;
if (
  args.some(
    (arg, index) =>
      arg !== "--list" &&
      arg !== "--source" &&
      !(sourceIndex >= 0 && index === sourceIndex + 1),
  ) ||
  (sourceIndex >= 0 && !requested)
) {
  console.error(
    "Usage: npm run lint:ai -- [--list] [--source ai/rules/frontend-code.md]",
  );
  process.exit(2);
}

const { manifest, errors } = validateCoverage();
if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

if (requested && !manifest.sources[requested]) {
  console.error(`Unknown policy source: ${requested}`);
  process.exit(2);
}

const sources = requested
  ? [[requested, manifest.sources[requested]]]
  : Object.entries(manifest.sources);
if (args.includes("--list")) {
  for (const [file, entry] of sources) {
    console.log(
      `${file}\n  lint: ${entry.checks.join(", ")}\n  evidence: ${entry.requiresEvidence}`,
    );
  }
} else {
  const selected = new Set(sources.flatMap(([, entry]) => entry.checks));
  selected.add("config:compiler");
  selected.add("config:eslint");
  if ([...selected].some((check) => check === "oxlint:client")) {
    selected.add("strict:client");
  }

  if (
    [...selected].some((check) =>
      ["oxlint:server", "oxlint:domain"].includes(check),
    )
  ) {
    selected.add("strict:server");
  }

  if (!requested) {
    selected.add("typecheck:domain");
  }

  let failures = 0;
  // Run every selected check, even when an earlier check fails.
  for (const [name, [command, ...arguments_]] of Object.entries(checks)) {
    if (!selected.has(name)) {
      continue;
    }

    console.log(`\n── ${name} ──`);
    const result = spawnSync(command, arguments_, {
      cwd: repositoryRoot,
      stdio: "inherit",
    });
    if (result.error) {
      console.error(result.error.message);
    }

    if (result.status !== 0) {
      failures += 1;
    }
  }
  console.log(
    `\nPolicy lint: ${selected.size} checks, ${failures} failed. Tests, security review and visual evidence remain separate requirements; see --list.`,
  );
  process.exitCode = failures === 0 ? 0 : 1;
}
