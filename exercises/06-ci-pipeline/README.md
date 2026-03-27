# Exercise 06: CI/CD Pipeline Integration

## Domains Covered
- **D3**: Claude Code Configuration & Workflows (20%) — Task 3.6
- **D4**: Prompt Engineering & Structured Output (20%) — Tasks 4.1, 4.5, 4.6

## Scenario

You are integrating Claude Code into your CI/CD pipeline. The system runs automated
code reviews, generates test cases, and provides feedback on pull requests. You need to
design prompts that provide actionable feedback and minimize false positives, handle
multi-file reviews without attention dilution, and use the correct API mode for each
workflow.

## What You Must Build

Edit `solution.ts` to implement the CI pipeline integration. Replace every `TODO` block.

### Requirements

1. **Non-interactive execution**:
   - Use `query()` with `permissionMode: "bypassPermissions"` and `allowDangerouslySkipPermissions: true`
   - Understand this is the SDK equivalent of the `-p` CLI flag for CI environments
   - Set `persistSession: false` for ephemeral CI runs

2. **Structured review output schema**:
   - Define a Zod schema for code review findings
   - Each finding: { file, line, severity, category, message, suggestedFix, detectedPattern }
   - Use `outputFormat: { type: "json_schema", schema }` for machine-parseable output
   - `detectedPattern` field enables analysis of dismissal patterns (Task 4.4)

3. **Explicit review criteria prompt** (Task 4.1):
   - Define WHAT to flag: bugs, security vulnerabilities, data flow issues, API misuse
   - Define WHAT to skip: minor style preferences, local naming patterns, subjective formatting
   - Include severity definitions with concrete code examples for each level
   - Do NOT use vague instructions like "be conservative" or "only high-confidence findings"

4. **Multi-pass review architecture** (Task 4.6):
   - Split large PRs into per-file analysis passes + cross-file integration pass
   - Per-file pass: analyze each file individually for local issues
   - Cross-file pass: examine data flow, API contracts, and integration between changed files
   - Use separate `query()` calls for each pass (session context isolation)

5. **Independent review instance** (Task 4.6):
   - Code review must run in a separate session from code generation
   - The reviewer should NOT have the generator's reasoning context
   - Implement as a separate `query()` call, not a self-review instruction

6. **Batch processing awareness** (Task 4.5):
   - Implement strategy selection: sync API for blocking pre-merge, batch for nightly audits
   - Include prior review findings when re-running after new commits
   - Instruct Claude to report only NEW or still-unaddressed issues

7. **Test generation with context** (Task 3.6):
   - Include existing test files in context to avoid duplicate test suggestions
   - Document testing standards in the system prompt (valuable tests, fixtures, conventions)

## Verification

Run: `npx tsx runner.ts verify 06`

## Exam Concepts Practiced

| Concept | Task Statement |
|---------|---------------|
| Explicit review criteria for precision | 4.1 |
| Multi-pass review (per-file + cross-file) | 4.6 |
| Independent review instance (no self-review) | 4.6 |
| Batch API vs synchronous for CI workflows | 4.5 |
| Non-interactive execution in CI | 3.6 |
| Structured JSON output for CI tooling | 3.6 |
| Feedback loop with detectedPattern | 4.4 |
