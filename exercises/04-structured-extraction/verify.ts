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
    results.push(check("File exists", false, "solution.ts not found.", "D4"));
    return buildSuite("04 - Structured Data Extraction", results);
  }

  // ------------------------------------------------------------------
  // D4 Task 4.3: JSON schema via outputFormat
  // ------------------------------------------------------------------
  const hasOutputFormat = containsPattern(source, /outputFormat\s*:\s*\{/);
  results.push(
    check(
      "Uses outputFormat for structured extraction",
      hasOutputFormat,
      hasOutputFormat
        ? "outputFormat configuration found"
        : "Must use outputFormat: { type: 'json_schema', schema } for guaranteed schema compliance",
      "D4",
      "Task 4.3"
    )
  );

  const hasJsonSchemaType = containsPattern(source, /type\s*:\s*["'`]json_schema["'`]/);
  results.push(
    check(
      "outputFormat type is json_schema",
      hasJsonSchemaType,
      hasJsonSchemaType
        ? "json_schema type found"
        : "outputFormat type must be 'json_schema'",
      "D4",
      "Task 4.3"
    )
  );

  const hasToJsonSchema = containsPattern(source, /z\.toJSONSchema|toJSONSchema/);
  results.push(
    check(
      "Converts Zod schema to JSON Schema",
      hasToJsonSchema,
      hasToJsonSchema
        ? "z.toJSONSchema() conversion found"
        : "Must convert Zod schema to JSON Schema using z.toJSONSchema()",
      "D4",
      "Task 4.3"
    )
  );

  const hasStructuredOutput = containsPattern(source, /structured_output/);
  results.push(
    check(
      "Parses structured_output from result",
      hasStructuredOutput,
      hasStructuredOutput
        ? "structured_output parsing found"
        : "Must parse message.structured_output from SDKResultSuccess",
      "D4",
      "Task 4.3"
    )
  );

  // ------------------------------------------------------------------
  // D4 Task 4.3: Schema design — nullable fields and enums
  // ------------------------------------------------------------------
  const nullableFieldCount = countMatches(source, /\.nullable\(\)|\.optional\(\)|null/);
  results.push(
    check(
      "Schema has 2+ optional/nullable fields",
      nullableFieldCount >= 2,
      nullableFieldCount >= 2
        ? `Found ${nullableFieldCount} nullable/optional indicators`
        : "Schema must have at least 2 optional/nullable fields (due_date, tax_amount, shipping_cost, etc.)",
      "D4",
      "Task 4.3"
    )
  );

  const hasEnumWithOther = containsAll(source, [/z\.enum/, /["'`]other["'`]/]);
  results.push(
    check(
      "Schema includes enum with 'other' option",
      hasEnumWithOther,
      hasEnumWithOther
        ? "Enum with 'other' option found"
        : "Must have at least 1 enum field with an 'other' option (e.g., payment_terms)",
      "D4",
      "Task 4.3"
    )
  );

  const hasDetailField = containsPattern(source, /detail|_detail/);
  results.push(
    check(
      "Schema has detail string for 'other' enum values",
      hasDetailField,
      hasDetailField
        ? "Detail field found for 'other' enum"
        : "When enum is 'other', include a detail string field (e.g., payment_terms_detail)",
      "D4",
      "Task 4.3"
    )
  );

  // ------------------------------------------------------------------
  // D4 Task 4.4: Self-correction fields
  // ------------------------------------------------------------------
  const hasCalculatedTotal = containsPattern(source, /calculated_total|calculatedTotal/);
  const hasStatedTotal = containsPattern(source, /stated_total|statedTotal/);
  results.push(
    check(
      "Schema includes calculated_total and stated_total for self-correction",
      hasCalculatedTotal && hasStatedTotal,
      hasCalculatedTotal && hasStatedTotal
        ? "Both calculated_total and stated_total found"
        : `Missing: ${[!hasCalculatedTotal && "calculated_total", !hasStatedTotal && "stated_total"].filter(Boolean).join(", ")}`,
      "D4",
      "Task 4.4"
    )
  );

  const hasConflictDetected = containsPattern(source, /conflict_detected|conflictDetected/);
  results.push(
    check(
      "Schema includes conflict_detected boolean",
      hasConflictDetected,
      hasConflictDetected
        ? "conflict_detected field found"
        : "Include a conflict_detected boolean for inconsistent source data",
      "D4",
      "Task 4.4"
    )
  );

  // ------------------------------------------------------------------
  // D4 Task 4.2: Few-shot examples
  // ------------------------------------------------------------------
  const promptContent = source.match(/systemPrompt\s*=\s*`([\s\S]*?)`/)?.[1] ?? "";
  const hasNonTodoPrompt = promptContent.length > 200 && !promptContent.includes("TODO");

  results.push(
    check(
      "System prompt is defined and substantial",
      hasNonTodoPrompt,
      hasNonTodoPrompt
        ? `System prompt is ${promptContent.length} chars`
        : "System prompt is missing, too short, or still contains TODO",
      "D4",
      "Task 4.2"
    )
  );

  const examplePatterns = [
    /[Ee]xample\s*1|Example.*standard|standard.*invoice/,
    /[Ee]xample\s*2|Example.*informal|incomplete|missing/,
  ];
  const fewShotCount = examplePatterns.filter((p) => p.test(promptContent)).length;
  results.push(
    check(
      "System prompt includes >=2 few-shot examples",
      fewShotCount >= 2,
      fewShotCount >= 2
        ? `Found ${fewShotCount} few-shot examples`
        : `Found only ${fewShotCount} few-shot examples. Need at least 2 showing different document formats.`,
      "D4",
      "Task 4.2"
    )
  );

  const showsNullHandling = /null|"null"|: null/i.test(promptContent);
  results.push(
    check(
      "Few-shot examples show null for missing fields",
      showsNullHandling,
      showsNullHandling
        ? "Null handling demonstrated in examples"
        : "Examples must show returning null for absent fields, not fabricated values",
      "D4",
      "Task 4.2"
    )
  );

  // ------------------------------------------------------------------
  // D4 Task 4.4: Validation-retry loop
  // ------------------------------------------------------------------
  const hasRetryLoop = containsAll(source, [/MAX_RETRIES|maxRetries|retry/, /attempt/i]);
  results.push(
    check(
      "Implements retry loop with attempt tracking",
      hasRetryLoop,
      hasRetryLoop
        ? "Retry loop with attempt tracking found"
        : "Must implement a retry loop that tracks attempts and stops after MAX_RETRIES",
      "D4",
      "Task 4.4"
    )
  );

  const hasErrorFeedback = containsAll(source, [
    /validat|error/i,
    /retry|re-prompt|follow.?up/i,
  ]);
  results.push(
    check(
      "Retry includes validation errors in feedback",
      hasErrorFeedback,
      hasErrorFeedback
        ? "Error feedback in retry prompt found"
        : "Retries must include specific validation errors so the model can self-correct",
      "D4",
      "Task 4.4"
    )
  );

  const hasRetryableCheck = containsPattern(source, /isRetryable|retryable/i);
  results.push(
    check(
      "Distinguishes retryable vs non-retryable errors",
      hasRetryableCheck,
      hasRetryableCheck
        ? "Retryable error classification found"
        : "Must distinguish retryable errors (format) from non-retryable (data absent from source)",
      "D4",
      "Task 4.4"
    )
  );

  // ------------------------------------------------------------------
  // D5 Task 5.5: Confidence scoring and human review
  // ------------------------------------------------------------------
  const hasConfidence = containsPattern(source, /confidence/i);
  results.push(
    check(
      "Implements field-level confidence scoring",
      hasConfidence,
      hasConfidence
        ? "Confidence scoring found"
        : "Must include field-level confidence scores (high/medium/low) in extraction output",
      "D5",
      "Task 5.5"
    )
  );

  const hasHumanReview = containsPattern(source, /[Hh]uman[Rr]eview|human.*review|needsHumanReview/);
  results.push(
    check(
      "Routes low-confidence extractions to human review",
      hasHumanReview,
      hasHumanReview
        ? "Human review routing found"
        : "Must route extractions with low confidence or conflicts to human review",
      "D5",
      "Task 5.5"
    )
  );

  // ------------------------------------------------------------------
  // D4 Task 4.5: Batch processing awareness
  // ------------------------------------------------------------------
  const hasBatchAwareness = containsAll(source, [/batch|Batch/i, /synchronous|sync|blocking/i]);
  results.push(
    check(
      "Documents sync vs batch API decision criteria",
      hasBatchAwareness,
      hasBatchAwareness
        ? "Batch vs sync processing logic/documentation found"
        : "Must include logic distinguishing when to use synchronous API vs Message Batches API",
      "D4",
      "Task 4.5"
    )
  );

  const hasCustomId = containsPattern(source, /custom_id|customId/);
  results.push(
    check(
      "Batch failure handling with custom_id",
      hasCustomId,
      hasCustomId
        ? "custom_id reference found"
        : "Must reference custom_id for correlating batch request/response pairs and handling failures",
      "D4",
      "Task 4.5"
    )
  );

  return buildSuite("04 - Structured Data Extraction", results);
}

export const verifier: ExerciseVerifier = {
  name: "04 - Structured Data Extraction",
  run: runChecks,
};
