import { readSourceFile, buildSuite, formatSuiteReport, type CheckResult, type CheckSuite } from "./checker.js";

export interface ExerciseVerifier {
  name: string;
  run(): Promise<CheckSuite>;
}

export async function runVerification(verifier: ExerciseVerifier): Promise<void> {
  console.log(`\nVerifying: ${verifier.name}...`);
  const suite = await verifier.run();
  console.log(formatSuiteReport(suite));

  if (suite.failed > 0) {
    process.exitCode = 1;
  }
}

export async function runAllVerifications(verifiers: ExerciseVerifier[]): Promise<void> {
  const suites: CheckSuite[] = [];

  for (const v of verifiers) {
    console.log(`\nVerifying: ${v.name}...`);
    const suite = await v.run();
    suites.push(suite);
    console.log(formatSuiteReport(suite));
  }

  const totalPassed = suites.reduce((s, suite) => s + suite.passed, 0);
  const totalChecks = suites.reduce((s, suite) => s + suite.total, 0);
  const allPassed = suites.every((s) => s.failed === 0);

  console.log(`\n${"=".repeat(60)}`);
  console.log("OVERALL SUMMARY");
  console.log(`${"=".repeat(60)}`);

  for (const s of suites) {
    const icon = s.failed === 0 ? "PASS" : "FAIL";
    console.log(`  [${icon}] ${s.exercise}: ${s.passed}/${s.total}`);
  }

  console.log(`\nTotal: ${totalPassed}/${totalChecks} checks passed`);

  if (allPassed) {
    console.log("ALL EXERCISES PASSED");
  } else {
    console.log("Some exercises need attention");
    process.exitCode = 1;
  }
}

export const DOMAIN_LABELS: Record<string, string> = {
  D1: "Agentic Architecture & Orchestration",
  D2: "Tool Design & MCP Integration",
  D3: "Claude Code Configuration & Workflows",
  D4: "Prompt Engineering & Structured Output",
  D5: "Context Management & Reliability",
};
