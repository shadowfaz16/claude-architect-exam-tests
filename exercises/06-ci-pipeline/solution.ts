import { query } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod/v4";

// ============================================================
// REVIEW OUTPUT SCHEMA
// ============================================================
// TODO: Define a Zod schema for structured code review findings.
//
// Each finding must include:
//   - file: string (file path)
//   - line: number (line number)
//   - severity: "critical" | "warning" | "info"
//   - category: "bug" | "security" | "performance" | "data_flow" | "api_misuse"
//   - message: string (clear description of the issue)
//   - suggestedFix: string | null (code suggestion when applicable)
//   - detectedPattern: string (code construct that triggered the finding, for dismissal analysis)
//
// The overall review result should include:
//   - findings: array of findings
//   - summary: string (overall assessment)
//   - filesReviewed: string[] (list of files analyzed)
//   - reviewPass: "per_file" | "cross_file" | "full" (which pass produced this)

const ReviewFinding = z.object({
  // TODO: Define finding fields
});

const ReviewResult = z.object({
  // TODO: Define overall review result
});

type ReviewResult = z.infer<typeof ReviewResult>;

const reviewJsonSchema = z.toJSONSchema(ReviewResult);

// ============================================================
// REVIEW CRITERIA PROMPT
// ============================================================
// TODO: Write a review criteria prompt that is EXPLICIT and SPECIFIC.
//
// Anti-patterns from the exam (DO NOT USE):
//   - "Be conservative" — too vague, doesn't improve precision
//   - "Only report high-confidence findings" — unreliable self-filtering
//   - "Check that comments are accurate" — too broad, causes false positives
//
// Instead, define:
//   1. WHAT TO FLAG (with examples):
//      - Bugs: null pointer dereferences, off-by-one errors, race conditions
//      - Security: SQL injection, XSS, unsanitized input, hardcoded secrets
//      - Data flow: unvalidated external data, type coercion issues
//      - API misuse: deprecated method calls, missing error handling on async ops
//
//   2. WHAT TO SKIP (with examples):
//      - Minor style: bracket placement, single vs double quotes
//      - Local naming: team-specific variable naming conventions
//      - Subjective: "this could be more readable" without specific improvement
//
//   3. SEVERITY DEFINITIONS with code examples:
//      - critical: Will cause runtime error or security vulnerability
//        Example: `user.name.toLowerCase()` when user can be null
//      - warning: Likely bug or significant code smell
//        Example: `catch(e) {}` swallowing errors silently
//      - info: Improvement suggestion with clear benefit
//        Example: Using `Array.includes()` instead of chained `||` comparisons

const reviewCriteriaPrompt = `
TODO: Replace with your explicit review criteria prompt.
`;

// ============================================================
// PER-FILE REVIEW PASS
// ============================================================
// TODO: Implement per-file analysis.
//
// For each changed file:
//   1. Call query() with ONLY that file's content
//   2. Use a separate query() call for each file (session isolation)
//   3. Use outputFormat with reviewJsonSchema
//   4. Set permissionMode: "bypassPermissions" for CI
//   5. Set persistSession: false for ephemeral runs
//   6. Set reviewPass: "per_file" in the prompt context

async function reviewFile(
  filePath: string,
  fileContent: string,
  existingTests?: string
): Promise<ReviewResult | null> {
  // TODO: Implement per-file review
  // Each call should be an independent query() — no shared session state
  // Include existing tests in context to avoid suggesting duplicates

  return null;
}

// ============================================================
// CROSS-FILE INTEGRATION PASS
// ============================================================
// TODO: Implement cross-file integration analysis.
//
// After all per-file reviews complete:
//   1. Aggregate per-file findings
//   2. Call query() with ALL changed files for cross-file analysis
//   3. Focus on: data flow between files, API contract consistency, integration issues
//   4. This is a SEPARATE query() from the per-file passes (independent context)
//   5. Set reviewPass: "cross_file" in the prompt context

async function reviewCrossFile(
  files: Array<{ path: string; content: string }>,
  perFileFindings: ReviewResult[]
): Promise<ReviewResult | null> {
  // TODO: Implement cross-file integration review
  // Focus on issues that only appear when examining file interactions
  // Include per-file findings so this pass can identify contradictions

  return null;
}

// ============================================================
// INCREMENTAL REVIEW (RE-RUN AFTER NEW COMMITS)
// ============================================================
// TODO: Implement incremental review logic.
//
// When re-running after new commits:
//   1. Include prior review findings in the prompt context
//   2. Instruct Claude to report ONLY:
//      - New issues introduced in the latest commit
//      - Issues from prior reviews that are STILL unaddressed
//   3. Do NOT re-report issues that were already fixed
//   This prevents duplicate comments on PRs.

async function reviewIncremental(
  files: Array<{ path: string; content: string }>,
  priorFindings: ReviewResult[]
): Promise<ReviewResult | null> {
  // TODO: Implement incremental review

  return null;
}

// ============================================================
// PROCESSING STRATEGY SELECTION
// ============================================================
// TODO: Implement strategy selection for different CI workflows.
//
// Synchronous API (real-time query()):
//   - Pre-merge checks: developers waiting for results
//   - PR review comments: need to post inline feedback
//   - Any blocking workflow where latency matters
//
// Message Batches API (50% cost savings):
//   - Nightly code quality audits
//   - Weekly technical debt reports
//   - Any non-blocking analysis with tolerant SLA
//   - Up to 24-hour processing window, no latency guarantee
//   - Cannot do multi-turn tool calling within a batch request
//   - Use custom_id to track individual file reviews in a batch

interface CIWorkflow {
  name: string;
  isBlocking: boolean;
  files: Array<{ path: string; content: string }>;
  priorFindings?: ReviewResult[];
  slaMinutes?: number;
}

function selectApiStrategy(workflow: CIWorkflow): {
  mode: "synchronous" | "batch";
  reason: string;
} {
  // TODO: Implement strategy selection
  // Blocking workflows -> synchronous
  // Non-blocking with high file count -> batch

  return { mode: "synchronous", reason: "TODO" };
}

// ============================================================
// MAIN PIPELINE ORCHESTRATOR
// ============================================================

async function runCIPipeline(workflow: CIWorkflow): Promise<{
  perFileResults: ReviewResult[];
  crossFileResult: ReviewResult | null;
  strategy: { mode: string; reason: string };
}> {
  const strategy = selectApiStrategy(workflow);

  // TODO: Orchestrate the full review pipeline:
  // 1. Run per-file reviews (in parallel if synchronous, batched if batch mode)
  // 2. Run cross-file integration review
  // 3. If incremental (priorFindings exist), filter to only new/unaddressed issues
  // 4. Return aggregated results

  const perFileResults: ReviewResult[] = [];
  let crossFileResult: ReviewResult | null = null;

  return { perFileResults, crossFileResult, strategy };
}

// ============================================================
// TEST RUN
// ============================================================

import { codeFiles } from "../shared/mock-data.js";

async function main() {
  const workflow: CIWorkflow = {
    name: "pre-merge-review",
    isBlocking: true,
    files: [
      { path: "src/utils/discount.ts", content: codeFiles.buggyFunction },
      { path: "src/components/Button.tsx", content: codeFiles.simpleComponent },
    ],
  };

  console.log("Running CI pipeline...");
  const result = await runCIPipeline(workflow);
  console.log(`Strategy: ${result.strategy.mode} (${result.strategy.reason})`);
  console.log(`Per-file results: ${result.perFileResults.length}`);
  console.log(`Cross-file result: ${result.crossFileResult ? "yes" : "no"}`);
}

main().catch(console.error);

export {
  ReviewFinding,
  ReviewResult,
  reviewJsonSchema,
  reviewCriteriaPrompt,
  reviewFile,
  reviewCrossFile,
  reviewIncremental,
  selectApiStrategy,
  runCIPipeline,
};
