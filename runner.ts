#!/usr/bin/env tsx
import { runVerification, runAllVerifications, type ExerciseVerifier, DOMAIN_LABELS } from "./exercises/shared/test-harness.js";
import { fileExists } from "./exercises/shared/checker.js";
import { join } from "node:path";

const EXERCISES_DIR = join(import.meta.dirname!, "exercises");

interface ExerciseMeta {
  id: string;
  name: string;
  domains: string[];
  solutionPath: string;
  verifyModule: string;
}

const EXERCISES: ExerciseMeta[] = [
  {
    id: "01",
    name: "Customer Support Agent",
    domains: ["D1", "D2", "D5"],
    solutionPath: "01-support-agent/solution.ts",
    verifyModule: "01-support-agent/verify.ts",
  },
  {
    id: "02",
    name: "Multi-Agent Research System",
    domains: ["D1", "D2", "D5"],
    solutionPath: "02-multi-agent-research/solution.ts",
    verifyModule: "02-multi-agent-research/verify.ts",
  },
  {
    id: "03",
    name: "MCP Tools & Dev Productivity",
    domains: ["D2", "D3"],
    solutionPath: "03-mcp-tools/solution.ts",
    verifyModule: "03-mcp-tools/verify.ts",
  },
  {
    id: "04",
    name: "Structured Data Extraction",
    domains: ["D4", "D5"],
    solutionPath: "04-structured-extraction/solution.ts",
    verifyModule: "04-structured-extraction/verify.ts",
  },
  {
    id: "05",
    name: "Claude Code Configuration",
    domains: ["D3"],
    solutionPath: "05-claude-code-config/solution",
    verifyModule: "05-claude-code-config/verify.ts",
  },
  {
    id: "06",
    name: "CI/CD Pipeline Integration",
    domains: ["D3", "D4"],
    solutionPath: "06-ci-pipeline/solution.ts",
    verifyModule: "06-ci-pipeline/verify.ts",
  },
];

async function loadVerifier(meta: ExerciseMeta): Promise<ExerciseVerifier> {
  const modulePath = join(EXERCISES_DIR, meta.verifyModule);
  const mod = await import(modulePath);
  return mod.verifier as ExerciseVerifier;
}

function printStatus() {
  console.log("\nClaude Certified Architect - Practice System Status");
  console.log("=".repeat(55));

  for (const ex of EXERCISES) {
    const solutionFile = join(EXERCISES_DIR, ex.solutionPath);
    const exists = fileExists(solutionFile);
    const domainTags = ex.domains.map((d) => d).join(", ");
    const status = exists ? "READY" : "NOT STARTED";
    console.log(`  [${status.padEnd(11)}] ${ex.id} - ${ex.name} (${domainTags})`);
  }

  console.log("\nDomain Coverage:");
  for (const [key, label] of Object.entries(DOMAIN_LABELS)) {
    const exercises = EXERCISES.filter((e) => e.domains.includes(key));
    const ids = exercises.map((e) => e.id).join(", ");
    console.log(`  ${key}: ${label} -> Exercises ${ids}`);
  }
}

async function main() {
  const [command, arg] = process.argv.slice(2);

  if (!command || command === "help") {
    console.log(`
Usage:
  npx tsx runner.ts status          Show completion status
  npx tsx runner.ts verify <id>     Verify a specific exercise (01-06)
  npx tsx runner.ts verify all      Verify all exercises
  npx tsx runner.ts help            Show this help
`);
    return;
  }

  if (command === "status") {
    printStatus();
    return;
  }

  if (command === "verify") {
    if (arg === "all") {
      const verifiers: ExerciseVerifier[] = [];
      for (const ex of EXERCISES) {
        try {
          verifiers.push(await loadVerifier(ex));
        } catch (err) {
          console.log(`  Skipping ${ex.id} - ${ex.name}: verify module not loadable`);
        }
      }
      await runAllVerifications(verifiers);
      return;
    }

    const exercise = EXERCISES.find((e) => e.id === arg);
    if (!exercise) {
      console.error(`Unknown exercise: ${arg}. Use 01-06 or "all".`);
      process.exit(1);
    }

    const verifier = await loadVerifier(exercise);
    await runVerification(verifier);
    return;
  }

  console.error(`Unknown command: ${command}. Run "npx tsx runner.ts help".`);
  process.exit(1);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
