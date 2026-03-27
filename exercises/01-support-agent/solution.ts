import { query, createSdkMcpServer, tool } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod/v4";

// ============================================================
// STATE TRACKING
// ============================================================
// Track whether get_customer has been called and returned a verified customer.
// This state is used by the PreToolUse hook to enforce ordering.
let verifiedCustomerId: string | null = null;

// ============================================================
// TOOL DEFINITIONS
// ============================================================
// TODO: Define 4 MCP tools using createSdkMcpServer() and tool().
//
// Each tool must:
//   - Have a description >50 characters explaining purpose, inputs, outputs, boundaries
//   - Use Zod schemas for input validation
//   - Return CallToolResult objects
//   - Return structured errors with isError: true, errorCategory, isRetryable
//
// Tools to implement:
//   1. get_customer — Look up customer by email or customer_id
//   2. lookup_order — Get order details by order_id (requires verified customer)
//   3. process_refund — Process refund for order (requires verified customer + eligible order)
//   4. escalate_to_human — Escalate to human with structured handoff summary

const supportServer = createSdkMcpServer({
  name: "customer-support",
  version: "1.0.0",
  tools: [
    // TODO: Implement get_customer tool
    // tool("get_customer", "<description>", { <zod schema> }, async (args) => { ... })

    // TODO: Implement lookup_order tool
    // tool("lookup_order", "<description>", { <zod schema> }, async (args) => { ... })

    // TODO: Implement process_refund tool
    // tool("process_refund", "<description>", { <zod schema> }, async (args) => { ... })

    // TODO: Implement escalate_to_human tool
    // tool("escalate_to_human", "<description>", { <zod schema> }, async (args) => { ... })
  ],
});

// ============================================================
// HOOKS
// ============================================================

// TODO: Implement PreToolUse hook
// This hook must:
//   - Check if the tool being called is "lookup_order" or "process_refund"
//   - If get_customer has NOT been called yet (verifiedCustomerId is null), BLOCK the call
//   - Return { decision: "block", reason: "..." } to block
//   - Return { continue: true } to allow
//
// Reference types:
//   PreToolUseHookInput: { tool_name, tool_input, tool_use_id }
//   PreToolUseHookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision, ... }

const preToolUseHook = async (input: any) => {
  // TODO: Implement prerequisite enforcement
  return { continue: true };
};

// TODO: Implement PostToolUse hook
// This hook must:
//   - Inspect tool_response for Unix timestamps and convert to ISO 8601
//   - Normalize numeric status codes to labels (e.g., 1 -> "active", 2 -> "suspended")
//   - Return { continue: true, hookSpecificOutput: { hookEventName: "PostToolUse", updatedMCPToolOutput } }
//
// Reference types:
//   PostToolUseHookInput: { tool_name, tool_input, tool_response, tool_use_id }
//   PostToolUseHookSpecificOutput: { hookEventName: "PostToolUse", additionalContext?, updatedMCPToolOutput? }

const postToolUseHook = async (input: any) => {
  // TODO: Implement data normalization
  return { continue: true };
};

// ============================================================
// SYSTEM PROMPT
// ============================================================

// TODO: Write a system prompt that includes:
//   1. Role description: You are a customer support agent for an e-commerce company
//   2. Available tools and when to use each one
//   3. MANDATORY workflow: Always call get_customer first before any order operations
//   4. Explicit escalation criteria with few-shot examples:
//      - ESCALATE when: customer requests human, policy is ambiguous, can't make progress
//      - DO NOT ESCALATE when: standard return, billing question you can answer, order lookup
//   5. Structured handoff format when escalating

const systemPrompt = `
TODO: Replace this with your system prompt.
`;

// ============================================================
// MAIN AGENT LOOP
// ============================================================

async function runSupportAgent(userMessage: string) {
  // Reset state for each conversation
  verifiedCustomerId = null;

  // TODO: Call query() with:
  //   - prompt: the user message
  //   - options.systemPrompt: your system prompt
  //   - options.mcpServers: { "customer-support": supportServer }
  //   - options.permissionMode: "bypassPermissions"
  //   - options.allowDangerouslySkipPermissions: true
  //   - options.hooks: { PreToolUse: [...], PostToolUse: [...] }
  //   - options.maxTurns: 10

  // TODO: Iterate over query() messages:
  //   - On stream_event: log tool usage
  //   - On result with subtype "success": return the result text
  //   - On result with error: log and return error info

  return "TODO: Implement agent loop";
}

// Run if executed directly
const testMessage = "Hi, I'd like to return my order #ORD-10001. My email is alice@example.com";
runSupportAgent(testMessage).then((result) => {
  console.log("\nAgent response:", result);
});

export { runSupportAgent, supportServer, systemPrompt, preToolUseHook, postToolUseHook };
