import { query } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod/v4";

// ============================================================
// EXTRACTION SCHEMA
// ============================================================
// TODO: Define a Zod schema for invoice extraction.
//
// Required fields:
//   - invoice_number: string
//   - vendor_name: string
//   - total_amount: number
//   - line_items: array of { description: string, quantity: number, unit_price: number, amount: number }
//
// Optional/nullable fields (at least 2):
//   - due_date: string | null (null when not present in document)
//   - tax_amount: number | null
//   - shipping_cost: number | null
//   - purchase_order_number: string | null
//
// Enum with "other" + detail:
//   - payment_terms: "net_30" | "net_60" | "due_on_receipt" | "other"
//   - payment_terms_detail: string | null (detail when payment_terms is "other")
//
// Self-correction fields:
//   - calculated_total: number (sum you computed from line items + tax + shipping)
//   - stated_total: number (total as written in the document)
//   - totals_match: boolean
//   - conflict_detected: boolean (true when source data is inconsistent)
//
// Field-level confidence:
//   - confidence: object with a key for each major field, valued "high" | "medium" | "low"

const ConfidenceLevel = z.enum(["high", "medium", "low"]);

const LineItem = z.object({
  // TODO: Define line item fields
});

const InvoiceExtraction = z.object({
  // TODO: Define all required, optional, enum, self-correction, and confidence fields
});

type InvoiceExtraction = z.infer<typeof InvoiceExtraction>;

// Convert to JSON Schema for outputFormat
const invoiceJsonSchema = z.toJSONSchema(InvoiceExtraction);

// ============================================================
// SYSTEM PROMPT WITH FEW-SHOT EXAMPLES
// ============================================================
// TODO: Write a system prompt that includes:
//
// 1. Role: You are a precise data extraction system for invoices
// 2. Instructions: Extract ONLY what is present in the document
//    - Return null for fields not found (never fabricate)
//    - Calculate totals independently and compare with stated totals
//    - Flag conflicts when calculated != stated
//
// 3. At least 2 few-shot examples:
//
//    Example 1 — Standard invoice:
//    Input: "INVOICE #INV-001\nVendor: Acme Corp\nItem: Widget x10 @ $5 = $50\nTax: $4.13\nTotal: $54.13"
//    Output: { invoice_number: "INV-001", vendor_name: "Acme Corp", total_amount: 54.13,
//              line_items: [{ description: "Widget", quantity: 10, unit_price: 5, amount: 50 }],
//              tax_amount: 4.13, shipping_cost: null, due_date: null, purchase_order_number: null,
//              payment_terms: "other", payment_terms_detail: null,
//              calculated_total: 54.13, stated_total: 54.13, totals_match: true, conflict_detected: false,
//              confidence: { invoice_number: "high", vendor_name: "high", total_amount: "high", ... } }
//
//    Example 2 — Informal/incomplete:
//    Input: "From: Bob's Shop\nStuff: misc hardware ~$200\nTotal: around $200"
//    Output: { invoice_number: null, vendor_name: "Bob's Shop", total_amount: 200,
//              line_items: [{ description: "misc hardware", quantity: 1, unit_price: 200, amount: 200 }],
//              tax_amount: null, shipping_cost: null, ... ,
//              confidence: { invoice_number: "low", vendor_name: "medium", total_amount: "low", ... } }
//
// 4. Format normalization rules: consistent date formats, currency without symbols in numbers

const systemPrompt = `
TODO: Replace with your system prompt including few-shot examples.
`;

// ============================================================
// VALIDATION HELPERS
// ============================================================

interface ValidationError {
  field: string;
  message: string;
  isRetryable: boolean;
}

// TODO: Implement semantic validation that checks:
//   - calculated_total vs stated_total mismatch
//   - Line item amounts summing correctly
//   - Required fields not being empty strings
//   - Confidence scores present for all major fields
function validateExtraction(extraction: InvoiceExtraction): ValidationError[] {
  const errors: ValidationError[] = [];
  // TODO: Implement validation checks
  return errors;
}

// ============================================================
// EXTRACTION WITH RETRY LOOP
// ============================================================

// TODO: Implement the extraction function with retry logic.
//
// Steps:
// 1. First attempt: call query() with the document and system prompt
// 2. Parse structured_output from SDKResultSuccess
// 3. Validate with Zod (schema) AND semantic validation (totals match)
// 4. On failure: build a retry prompt that includes:
//    - The original document
//    - The failed extraction result
//    - Specific validation errors
//    - Instructions to fix only the specific errors
// 5. Retry up to MAX_RETRIES times
// 6. Track which errors are retryable vs not

const MAX_RETRIES = 3;

async function extractInvoice(document: string): Promise<{
  extraction: InvoiceExtraction | null;
  attempts: number;
  errors: ValidationError[];
  needsHumanReview: boolean;
}> {
  let attempts = 0;
  let lastExtraction: InvoiceExtraction | null = null;
  let lastErrors: ValidationError[] = [];

  // TODO: Implement retry loop
  // Each attempt should:
  //   1. Build the prompt (first attempt: document only; retries: document + failed result + errors)
  //   2. Call query() with outputFormat: { type: "json_schema", schema: invoiceJsonSchema }
  //   3. Parse message.structured_output on success
  //   4. Validate with both Zod and semantic checks
  //   5. Break if valid, continue if retryable errors remain

  // TODO: Determine if human review is needed
  // Route to human review when:
  //   - Any field has confidence "low"
  //   - Conflict detected between calculated and stated totals
  //   - Non-retryable errors remain after max retries

  return {
    extraction: lastExtraction,
    attempts,
    errors: lastErrors,
    needsHumanReview: false, // TODO: compute this
  };
}

// ============================================================
// BATCH PROCESSING AWARENESS
// ============================================================
// TODO: Implement (or document with detailed comments) batch processing strategy.
//
// Key decisions:
//   - Synchronous API: for blocking pre-merge checks, user-facing extraction
//   - Message Batches API: for overnight bulk processing (50% cost savings)
//     * Up to 24-hour processing window, no latency SLA
//     * No multi-turn tool calling within a batch request
//     * Use custom_id to correlate request/response pairs
//   - Batch failure handling:
//     * Identify failed documents by custom_id
//     * Resubmit failed docs with modifications (e.g., chunk oversized documents)
//   - Prompt refinement: test on sample set before batch-processing large volumes

interface BatchConfig {
  useBatchApi: boolean;
  reason: string;
  submissionWindowHours: number;
  slaHours: number;
}

function selectProcessingStrategy(params: {
  documentCount: number;
  isBlocking: boolean;
  slaHours: number;
}): BatchConfig {
  // TODO: Implement strategy selection logic
  // If blocking (pre-merge, user-facing): use synchronous API
  // If non-blocking + high volume + tolerant SLA: use batch API
  // Calculate submission windows based on SLA constraints

  return {
    useBatchApi: false,
    reason: "TODO",
    submissionWindowHours: 0,
    slaHours: params.slaHours,
  };
}

// ============================================================
// MAIN
// ============================================================

// Test with sample documents
import { invoiceDocuments } from "../shared/mock-data.js";

async function main() {
  console.log("Extracting standard invoice...");
  const result = await extractInvoice(invoiceDocuments.standard);
  console.log(`Attempts: ${result.attempts}`);
  console.log(`Needs human review: ${result.needsHumanReview}`);
  console.log(`Errors: ${result.errors.length}`);
  if (result.extraction) {
    console.log(`Extracted: ${JSON.stringify(result.extraction, null, 2)}`);
  }
}

main().catch(console.error);

export {
  InvoiceExtraction,
  invoiceJsonSchema,
  systemPrompt,
  validateExtraction,
  extractInvoice,
  selectProcessingStrategy,
  MAX_RETRIES,
};
