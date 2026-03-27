# Exercise 01: Customer Support Resolution Agent

## Domains Covered
- **D1**: Agentic Architecture & Orchestration (27%) — Tasks 1.1, 1.4, 1.5
- **D2**: Tool Design & MCP Integration (18%) — Tasks 2.1, 2.2
- **D5**: Context Management & Reliability (15%) — Task 5.2

## Scenario

You are building a customer support resolution agent using the Claude Agent SDK.
The agent handles returns, billing disputes, and account issues. It has access to
backend systems through custom MCP tools. Your target is 80%+ first-contact
resolution while knowing when to escalate.

## What You Must Build

Edit `solution.ts` to implement a working customer support agent. Replace every
`TODO` block with your implementation.

### Requirements

1. **Define 4 MCP tools** using `createSdkMcpServer()` and `tool()`:
   - `get_customer` — Looks up a customer by email or ID. Returns customer profile.
   - `lookup_order` — Retrieves order details by order ID. Requires a verified customer ID.
   - `process_refund` — Processes a refund for an order. Requires verified customer + eligible order.
   - `escalate_to_human` — Escalates the case to a human agent with a structured handoff summary.

   Each tool must have a **descriptive description** (>50 characters) that clearly
   states purpose, expected inputs, outputs, and when to use it vs alternatives.

2. **Implement structured error responses** in your tools:
   - Use `isError: true` in the `CallToolResult` when errors occur.
   - Include `errorCategory` (transient/validation/permission/business), `isRetryable` boolean,
     and a human-readable description in the error content.

3. **Add a PreToolUse hook** that enforces a programmatic prerequisite:
   - Block `lookup_order` and `process_refund` if `get_customer` has not been called yet.
   - Track state externally (not via prompting) — this is deterministic enforcement.

4. **Add a PostToolUse hook** that normalizes tool output:
   - Convert Unix timestamps to ISO 8601 strings.
   - Normalize status codes to human-readable labels.

5. **Write a system prompt** that includes:
   - Explicit escalation criteria with few-shot examples.
   - When to escalate: customer requests human, policy gaps, inability to progress.
   - When NOT to escalate: straightforward cases within agent capability.

6. **Stream and handle results** from `query()`:
   - Process `stream_event` messages during execution.
   - Handle `result` message type for completion.

## Verification

Run: `npx tsx runner.ts verify 01`

## Exam Concepts Practiced

| Concept | Task Statement |
|---------|---------------|
| Agentic loop with stop_reason handling | 1.1 |
| Programmatic prerequisite enforcement via hooks | 1.4, 1.5 |
| PostToolUse hooks for data normalization | 1.5 |
| Tool descriptions for reliable selection | 2.1 |
| Structured MCP error responses | 2.2 |
| Escalation criteria with few-shot examples | 5.2 |
