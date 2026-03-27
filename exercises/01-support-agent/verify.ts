import { join } from "node:path";
import {
  check,
  buildSuite,
  readSourceFile,
  containsPattern,
  countMatches,
  extractToolDescriptions,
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
    results.push(check("File exists", false, "solution.ts not found. Create it from the template.", "D1"));
    return buildSuite("01 - Customer Support Agent", results);
  }

  // ------------------------------------------------------------------
  // D2 Task 2.1: Tool definitions with descriptive descriptions
  // ------------------------------------------------------------------
  const toolCallCount = countMatches(source, /\btool\s*\(/);
  results.push(
    check(
      "Defines 4 MCP tools using tool()",
      toolCallCount >= 4,
      toolCallCount >= 4
        ? `Found ${toolCallCount} tool() calls`
        : `Found only ${toolCallCount} tool() calls, need at least 4`,
      "D2",
      "Task 2.1"
    )
  );

  const hasGetCustomer = containsPattern(source, /tool\s*\(\s*["'`]get_customer["'`]/);
  const hasLookupOrder = containsPattern(source, /tool\s*\(\s*["'`]lookup_order["'`]/);
  const hasProcessRefund = containsPattern(source, /tool\s*\(\s*["'`]process_refund["'`]/);
  const hasEscalate = containsPattern(source, /tool\s*\(\s*["'`]escalate_to_human["'`]/);

  results.push(
    check(
      "All 4 required tools defined",
      hasGetCustomer && hasLookupOrder && hasProcessRefund && hasEscalate,
      hasGetCustomer && hasLookupOrder && hasProcessRefund && hasEscalate
        ? "All tools present: get_customer, lookup_order, process_refund, escalate_to_human"
        : `Missing tools: ${[
            !hasGetCustomer && "get_customer",
            !hasLookupOrder && "lookup_order",
            !hasProcessRefund && "process_refund",
            !hasEscalate && "escalate_to_human",
          ]
            .filter(Boolean)
            .join(", ")}`,
      "D2",
      "Task 2.1"
    )
  );

  const descriptions = extractToolDescriptions(source);
  const longDescriptions = descriptions.filter((d) => d.length > 50);
  results.push(
    check(
      "Tool descriptions are sufficiently detailed (>50 chars each)",
      longDescriptions.length >= 4,
      longDescriptions.length >= 4
        ? `All ${longDescriptions.length} descriptions exceed 50 characters`
        : `Only ${longDescriptions.length}/${descriptions.length} descriptions exceed 50 chars. Make them more detailed.`,
      "D2",
      "Task 2.1"
    )
  );

  // ------------------------------------------------------------------
  // D2 Task 2.2: Structured error responses
  // ------------------------------------------------------------------
  const hasIsError = containsPattern(source, /isError\s*:\s*true/);
  results.push(
    check(
      "Tools return structured errors with isError: true",
      hasIsError,
      hasIsError
        ? "Found isError: true in tool error responses"
        : "No isError: true found. Tools must return { isError: true, content: [...] } for errors.",
      "D2",
      "Task 2.2"
    )
  );

  const hasErrorCategory = containsPattern(source, /errorCategory/);
  results.push(
    check(
      "Error responses include errorCategory",
      hasErrorCategory,
      hasErrorCategory
        ? "Found errorCategory in error responses"
        : "Missing errorCategory (transient/validation/permission/business) in error responses",
      "D2",
      "Task 2.2"
    )
  );

  const hasIsRetryable = containsPattern(source, /isRetryable/);
  results.push(
    check(
      "Error responses include isRetryable flag",
      hasIsRetryable,
      hasIsRetryable
        ? "Found isRetryable in error responses"
        : "Missing isRetryable boolean in error responses",
      "D2",
      "Task 2.2"
    )
  );

  // ------------------------------------------------------------------
  // D1 Task 1.4/1.5: PreToolUse hook for prerequisite enforcement
  // ------------------------------------------------------------------
  const hasPreToolUse = containsPattern(source, /PreToolUse/);
  results.push(
    check(
      "PreToolUse hook is configured",
      hasPreToolUse,
      hasPreToolUse
        ? "PreToolUse hook found in configuration"
        : "No PreToolUse hook found. Must enforce get_customer prerequisite programmatically.",
      "D1",
      "Task 1.4"
    )
  );

  const hasBlockDecision = containsPattern(source, /decision\s*:\s*["'`]block["'`]/);
  const hasPermissionBlock = containsPattern(source, /permissionDecision\s*:\s*["'`]block["'`]/);
  results.push(
    check(
      "PreToolUse hook blocks unauthorized tool calls",
      hasBlockDecision || hasPermissionBlock,
      hasBlockDecision || hasPermissionBlock
        ? "Hook returns block decision for unauthorized calls"
        : "Hook must return { decision: 'block' } or { hookSpecificOutput: { permissionDecision: 'block' } } when prerequisite not met",
      "D1",
      "Task 1.4"
    )
  );

  const checksCustomerState = containsPattern(source, /verifiedCustomerId/);
  results.push(
    check(
      "PreToolUse hook checks verifiedCustomerId state",
      checksCustomerState,
      checksCustomerState
        ? "Hook references verifiedCustomerId for state tracking"
        : "Hook must check verifiedCustomerId to determine if get_customer has been called",
      "D1",
      "Task 1.5"
    )
  );

  // ------------------------------------------------------------------
  // D1 Task 1.5: PostToolUse hook for data normalization
  // ------------------------------------------------------------------
  const hasPostToolUse = containsPattern(source, /PostToolUse/);
  results.push(
    check(
      "PostToolUse hook is configured",
      hasPostToolUse,
      hasPostToolUse
        ? "PostToolUse hook found"
        : "No PostToolUse hook. Must normalize timestamps and status codes.",
      "D1",
      "Task 1.5"
    )
  );

  const hasTimestampConversion = containsAll(source, [
    /toISOString|new Date/,
    /PostToolUse|postToolUse/,
  ]);
  results.push(
    check(
      "PostToolUse hook converts timestamps",
      hasTimestampConversion,
      hasTimestampConversion
        ? "Timestamp conversion logic found in PostToolUse context"
        : "PostToolUse hook should convert Unix timestamps to ISO 8601 using new Date().toISOString()",
      "D1",
      "Task 1.5"
    )
  );

  // ------------------------------------------------------------------
  // D5 Task 5.2: System prompt with escalation criteria
  // ------------------------------------------------------------------
  const hasSystemPrompt = containsPattern(source, /systemPrompt\s*[:=]/);
  const promptContent = source.match(/systemPrompt\s*=\s*`([\s\S]*?)`/)?.[1] ?? "";
  const hasNonEmptyPrompt = promptContent.length > 100 && !promptContent.includes("TODO");

  results.push(
    check(
      "System prompt is defined and non-trivial",
      hasNonEmptyPrompt,
      hasNonEmptyPrompt
        ? `System prompt is ${promptContent.length} chars`
        : "System prompt is missing, too short, or still contains TODO placeholder",
      "D5",
      "Task 5.2"
    )
  );

  const hasEscalationCriteria = /escalat/i.test(promptContent);
  results.push(
    check(
      "System prompt includes escalation criteria",
      hasEscalationCriteria,
      hasEscalationCriteria
        ? "Escalation criteria found in system prompt"
        : "System prompt must define when to escalate vs resolve autonomously",
      "D5",
      "Task 5.2"
    )
  );

  // ------------------------------------------------------------------
  // D1 Task 1.1: Agentic loop — query() usage and result handling
  // ------------------------------------------------------------------
  const hasQueryCall = containsPattern(source, /\bquery\s*\(/);
  results.push(
    check(
      "Calls query() to run the agent",
      hasQueryCall,
      hasQueryCall ? "query() call found" : "Must call query() from the SDK to run the agent",
      "D1",
      "Task 1.1"
    )
  );

  const hasStreamHandling = containsPattern(source, /stream_event|message\.type/);
  results.push(
    check(
      "Handles streaming events from query()",
      hasStreamHandling,
      hasStreamHandling
        ? "Stream event handling found"
        : "Must handle stream_event messages during agent execution",
      "D1",
      "Task 1.1"
    )
  );

  const hasResultHandling = containsPattern(source, /["'`]result["'`]|message\.type\s*===?\s*["'`]result/);
  results.push(
    check(
      "Handles result message type",
      hasResultHandling,
      hasResultHandling
        ? "Result handling found"
        : "Must check for message.type === 'result' to detect agent completion",
      "D1",
      "Task 1.1"
    )
  );

  const hasMcpServerConfig = containsPattern(source, /mcpServers\s*:/);
  results.push(
    check(
      "Passes MCP server to query() options",
      hasMcpServerConfig,
      hasMcpServerConfig
        ? "mcpServers configuration found in query options"
        : "Must pass mcpServers: { 'customer-support': supportServer } in query options",
      "D2",
      "Task 2.4"
    )
  );

  const hasHooksConfig = containsPattern(source, /hooks\s*:\s*\{/);
  results.push(
    check(
      "Hooks configured in query() options",
      hasHooksConfig,
      hasHooksConfig
        ? "Hooks configuration found"
        : "Must configure hooks: { PreToolUse: [...], PostToolUse: [...] } in query options",
      "D1",
      "Task 1.5"
    )
  );

  // ------------------------------------------------------------------
  // Zod schema usage
  // ------------------------------------------------------------------
  const hasZodSchemas = containsPattern(source, /z\.\w+/);
  results.push(
    check(
      "Uses Zod schemas for tool input validation",
      hasZodSchemas,
      hasZodSchemas
        ? "Zod schema usage found"
        : "Tool input schemas must use Zod (z.object, z.string, etc.)",
      "D2",
      "Task 2.1"
    )
  );

  return buildSuite("01 - Customer Support Agent", results);
}

export const verifier: ExerciseVerifier = {
  name: "01 - Customer Support Agent",
  run: runChecks,
};
