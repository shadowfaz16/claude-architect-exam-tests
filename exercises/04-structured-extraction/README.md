# Exercise 04: Structured Data Extraction Pipeline

## Domains Covered
- **D4**: Prompt Engineering & Structured Output (20%) — Tasks 4.1, 4.2, 4.3, 4.4, 4.5
- **D5**: Context Management & Reliability (15%) — Task 5.5

## Scenario

You are building a structured data extraction system using Claude. The system extracts
information from unstructured invoice documents, validates the output using JSON schemas,
and maintains high accuracy. It must handle edge cases gracefully (missing data, conflicting
totals, varied formats) and integrate with downstream systems.

## What You Must Build

Edit `solution.ts` to implement the extraction pipeline. Replace every `TODO` block.

### Requirements

1. **Define extraction schema using Zod**:
   - Required fields: invoice_number, vendor_name, total_amount, line_items
   - Optional/nullable fields: due_date, tax_amount, shipping_cost, purchase_order_number
   - Enum with "other" option: payment_terms ("net_30", "net_60", "due_on_receipt", "other")
   - When payment_terms is "other", include a payment_terms_detail string field
   - Field-level confidence scores for each extracted value
   - Self-correction fields: calculated_total (sum of line items) and stated_total (from document)

2. **Configure query() with outputFormat**:
   - Convert Zod schema to JSON Schema using `z.toJSONSchema()`
   - Pass as `outputFormat: { type: "json_schema", schema }`
   - Parse `structured_output` from `SDKResultSuccess`

3. **Include few-shot examples in system prompt** (>=2 examples):
   - Example 1: Standard invoice with all fields present
   - Example 2: Informal/incomplete document with missing fields (return null, not fabricated)
   - Show extraction from varied document formats (tables vs prose vs lists)
   - Demonstrate correct handling of nullable fields (null when absent, not guessed)

4. **Implement validation-retry loop**:
   - After extraction, validate with Zod: check calculated_total matches stated_total
   - On validation failure: re-prompt with original document + failed extraction + specific errors
   - Track which errors are retryable (format mismatch) vs not (data absent from source)
   - Limit retries to 3 attempts

5. **Add field-level confidence scoring**:
   - Each extracted field gets a confidence: "high" | "medium" | "low"
   - Route low-confidence extractions to human review
   - Document the routing logic

6. **Design batch processing awareness**:
   - Include logic/comments distinguishing when to use synchronous API vs Message Batches API
   - Document: batch for overnight reports (50% savings, 24hr window), sync for blocking workflows
   - Handle batch failures: identify failed docs by custom_id, resubmit with modifications

## Verification

Run: `npx tsx runner.ts verify 04`

## Exam Concepts Practiced

| Concept | Task Statement |
|---------|---------------|
| Explicit review criteria for precision | 4.1 |
| Few-shot examples for format consistency | 4.2 |
| JSON schema via tool_use / outputFormat | 4.3 |
| Validation-retry loops with error feedback | 4.4 |
| Batch API vs synchronous processing | 4.5 |
| Confidence scoring and human review routing | 5.5 |
