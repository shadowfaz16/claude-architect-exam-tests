import { join } from "node:path";
import {
  check,
  buildSuite,
  readSourceFile,
  containsPattern,
  countMatches,
  containsAll,
  type CheckResult,
  type CheckSuite,
} from "../shared/checker.js";
import type { ExerciseVerifier } from "../shared/test-harness.js";

const SOLUTION_PATH = join(import.meta.dirname!, "solution.ts");

async function runChecks(): Promise<CheckSuite> {
  const results: CheckResult[] = [];
  let source: string;

  try {
    source = await readSourceFile(SOLUTION_PATH);
  } catch {
    results.push(check("File exists", false, "solution.ts not found.", "D3"));
    return buildSuite("06 - CI/CD Pipeline Integration", results);
  }

  // ------------------------------------------------------------------
  // D3 Task 3.6: Non-interactive execution
  // ------------------------------------------------------------------
  const hasBypassPermissions = containsPattern(source, /permissionMode\s*:\s*["'`]bypassPermissions["'`]/);
  results.push(
    check(
      "Uses permissionMode: bypassPermissions for CI",
      hasBypassPermissions,
      hasBypassPermissions
        ? "bypassPermissions mode found"
        : "Must use permissionMode: 'bypassPermissions' for non-interactive CI execution (equivalent to -p flag)",
      "D3",
      "Task 3.6"
    )
  );

  const hasAllowDangerous = containsPattern(source, /allowDangerouslySkipPermissions\s*:\s*true/);
  results.push(
    check(
      "Sets allowDangerouslySkipPermissions: true",
      hasAllowDangerous,
      hasAllowDangerous
        ? "allowDangerouslySkipPermissions found"
        : "Must set allowDangerouslySkipPermissions: true when using bypassPermissions",
      "D3",
      "Task 3.6"
    )
  );

  const hasPersistSession = containsPattern(source, /persistSession\s*:\s*false/);
  results.push(
    check(
      "Sets persistSession: false for ephemeral CI",
      hasPersistSession,
      hasPersistSession
        ? "persistSession: false found"
        : "Set persistSession: false for CI runs that don't need session history",
      "D3",
      "Task 3.6"
    )
  );

  // ------------------------------------------------------------------
  // D3 Task 3.6: Structured output for CI
  // ------------------------------------------------------------------
  const hasOutputFormat = containsPattern(source, /outputFormat\s*:\s*\{/);
  results.push(
    check(
      "Uses outputFormat for structured review output",
      hasOutputFormat,
      hasOutputFormat
        ? "outputFormat configuration found"
        : "Must use outputFormat: { type: 'json_schema', schema } for machine-parseable CI output",
      "D3",
      "Task 3.6"
    )
  );

  const hasReviewSchema = containsAll(source, [
    /severity/,
    /category/,
    /suggestedFix|suggested_fix/,
    /file/,
  ]);
  results.push(
    check(
      "Review schema includes required fields (severity, category, file, suggestedFix)",
      hasReviewSchema,
      hasReviewSchema
        ? "All required review schema fields found"
        : "Review schema must include: file, line, severity, category, message, suggestedFix",
      "D4",
      "Task 4.1"
    )
  );

  const hasDetectedPattern = containsPattern(source, /detectedPattern|detected_pattern/);
  results.push(
    check(
      "Review schema includes detectedPattern for dismissal analysis",
      hasDetectedPattern,
      hasDetectedPattern
        ? "detectedPattern field found"
        : "Include a detectedPattern field to enable analysis of false positive patterns (Task 4.4)",
      "D4",
      "Task 4.4"
    )
  );

  // ------------------------------------------------------------------
  // D4 Task 4.1: Explicit review criteria
  // ------------------------------------------------------------------
  const promptMatch = source.match(/reviewCriteriaPrompt\s*=\s*`([\s\S]*?)`/);
  const promptContent = promptMatch?.[1] ?? "";
  const hasNonTodoPrompt = promptContent.length > 200 && !promptContent.includes("TODO");

  results.push(
    check(
      "Review criteria prompt is substantial",
      hasNonTodoPrompt,
      hasNonTodoPrompt
        ? `Review prompt is ${promptContent.length} chars`
        : "Review criteria prompt is missing or still contains TODO",
      "D4",
      "Task 4.1"
    )
  );

  const hasExplicitFlags = /bug|security|vulnerabilit|injection|null.*pointer|race.*condition/i.test(promptContent);
  results.push(
    check(
      "Prompt defines specific issue categories to flag",
      hasExplicitFlags,
      hasExplicitFlags
        ? "Explicit issue categories found (bugs, security, etc.)"
        : "Must define WHAT to flag with specific categories (bugs, security vulnerabilities, etc.)",
      "D4",
      "Task 4.1"
    )
  );

  const hasSkipCriteria = /skip|ignore|do not flag|don't flag|style|formatting/i.test(promptContent);
  results.push(
    check(
      "Prompt defines what to SKIP (reduces false positives)",
      hasSkipCriteria,
      hasSkipCriteria
        ? "Skip criteria found"
        : "Must explicitly define WHAT TO SKIP (minor style, naming preferences, subjective formatting)",
      "D4",
      "Task 4.1"
    )
  );

  const hasSeverityDefs = /critical.*example|warning.*example|severity/i.test(promptContent) ||
    containsAll(source, [/critical/i, /warning/i, /info/i]);
  results.push(
    check(
      "Prompt includes severity definitions",
      hasSeverityDefs,
      hasSeverityDefs
        ? "Severity definitions found"
        : "Define severity levels (critical/warning/info) with concrete code examples for each",
      "D4",
      "Task 4.1"
    )
  );

  // ------------------------------------------------------------------
  // D4 Task 4.6: Multi-pass review architecture
  // ------------------------------------------------------------------
  const hasPerFileReview = containsPattern(source, /reviewFile|per.?file|perFile/i);
  const hasCrossFileReview = containsPattern(source, /reviewCrossFile|cross.?file|crossFile/i);
  results.push(
    check(
      "Implements per-file review pass",
      hasPerFileReview,
      hasPerFileReview
        ? "Per-file review function found"
        : "Must implement per-file analysis that reviews each file individually",
      "D4",
      "Task 4.6"
    )
  );
  results.push(
    check(
      "Implements cross-file integration pass",
      hasCrossFileReview,
      hasCrossFileReview
        ? "Cross-file review function found"
        : "Must implement cross-file pass examining data flow and integration between files",
      "D4",
      "Task 4.6"
    )
  );

  const queryCallCount = countMatches(source, /\bquery\s*\(/);
  results.push(
    check(
      "Multiple query() calls (separate sessions for review isolation)",
      queryCallCount >= 2,
      queryCallCount >= 2
        ? `Found ${queryCallCount} query() calls (proper session isolation)`
        : "Must use separate query() calls for per-file and cross-file passes (session context isolation)",
      "D4",
      "Task 4.6"
    )
  );

  const hasReviewPassField = containsPattern(source, /reviewPass|review_pass/);
  results.push(
    check(
      "Tracks which review pass produced findings",
      hasReviewPassField,
      hasReviewPassField
        ? "reviewPass tracking found"
        : "Include a reviewPass field ('per_file' | 'cross_file') to track finding origin",
      "D4",
      "Task 4.6"
    )
  );

  // ------------------------------------------------------------------
  // D4 Task 4.6: Independent review (no self-review)
  // ------------------------------------------------------------------
  const hasIndependentReview = containsAll(source, [
    /separate|independent|isolat/i,
    /review|context/i,
  ]);
  results.push(
    check(
      "Review runs independently from code generation context",
      hasIndependentReview,
      hasIndependentReview
        ? "Independent review pattern found"
        : "Code review must run in a separate session (not self-review in the same context)",
      "D4",
      "Task 4.6"
    )
  );

  // ------------------------------------------------------------------
  // D4 Task 4.5: Batch vs sync processing
  // ------------------------------------------------------------------
  const hasStrategySelection = containsPattern(source, /selectApiStrategy|mode.*synchronous|mode.*batch/i);
  results.push(
    check(
      "Implements API strategy selection (sync vs batch)",
      hasStrategySelection,
      hasStrategySelection
        ? "Strategy selection logic found"
        : "Must implement logic to choose sync API (blocking) vs batch API (overnight)",
      "D4",
      "Task 4.5"
    )
  );

  const hasBatchAwareness = containsAll(source, [
    /batch|Batch/,
    /blocking|isBlocking|synchronous/i,
  ]);
  results.push(
    check(
      "Distinguishes blocking vs non-blocking workflows",
      hasBatchAwareness,
      hasBatchAwareness
        ? "Blocking/non-blocking distinction found"
        : "Must distinguish blocking (pre-merge) from non-blocking (nightly audit) workflows",
      "D4",
      "Task 4.5"
    )
  );

  // ------------------------------------------------------------------
  // D3 Task 3.6: Incremental review
  // ------------------------------------------------------------------
  const hasIncrementalReview = containsPattern(source, /reviewIncremental|incremental|priorFindings/i);
  results.push(
    check(
      "Implements incremental review (avoid duplicate comments)",
      hasIncrementalReview,
      hasIncrementalReview
        ? "Incremental review logic found"
        : "Must include prior findings when re-running, reporting only new/unaddressed issues",
      "D3",
      "Task 3.6"
    )
  );

  // ------------------------------------------------------------------
  // D3 Task 3.6: Test generation context
  // ------------------------------------------------------------------
  const hasExistingTestContext = containsPattern(source, /existingTests|existing.*test|test.*context/i);
  results.push(
    check(
      "Includes existing tests in context to avoid duplicates",
      hasExistingTestContext,
      hasExistingTestContext
        ? "Existing test context found"
        : "Must include existing test files in context so test generation avoids duplicates (Task 3.6)",
      "D3",
      "Task 3.6"
    )
  );

  return buildSuite("06 - CI/CD Pipeline Integration", results);
}

export const verifier: ExerciseVerifier = {
  name: "06 - CI/CD Pipeline Integration",
  run: runChecks,
};
