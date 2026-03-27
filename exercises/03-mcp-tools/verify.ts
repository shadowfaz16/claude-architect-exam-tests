import { join } from "node:path";
import {
  check,
  buildSuite,
  readSourceFile,
  fileExists,
  containsPattern,
  countMatches,
  extractToolDescriptions,
  checkMinDescriptionLength,
  type CheckResult,
  type CheckSuite,
} from "../shared/checker.js";
import type { ExerciseVerifier } from "../shared/test-harness.js";

const SOLUTION_PATH = join(import.meta.dirname!, "solution.ts");
const MCP_CONFIG_PATH = join(import.meta.dirname!, "mcp-config.json");

async function runChecks(): Promise<CheckSuite> {
  const results: CheckResult[] = [];
  let source: string;

  try {
    source = await readSourceFile(SOLUTION_PATH);
  } catch {
    results.push(check("File exists", false, "solution.ts not found.", "D2"));
    return buildSuite("03 - MCP Tools & Dev Productivity", results);
  }

  // ------------------------------------------------------------------
  // D2 Task 2.1: Tool definitions with differentiated descriptions
  // ------------------------------------------------------------------
  const toolCallCount = countMatches(source, /\btool\s*\(/);
  results.push(
    check(
      "Defines 4+ custom MCP tools using tool()",
      toolCallCount >= 4,
      toolCallCount >= 4
        ? `Found ${toolCallCount} tool() definitions`
        : `Found only ${toolCallCount} tool() calls, need at least 4`,
      "D2",
      "Task 2.1"
    )
  );

  const hasSearchCodebase = containsPattern(source, /tool\s*\(\s*["'`]search_codebase["'`]/);
  const hasFindFiles = containsPattern(source, /tool\s*\(\s*["'`]find_files_by_pattern["'`]/);
  const hasAnalyzeDeps = containsPattern(source, /tool\s*\(\s*["'`]analyze_dependencies["'`]/);
  const hasFileHistory = containsPattern(source, /tool\s*\(\s*["'`]get_file_history["'`]/);

  results.push(
    check(
      "All 4 required tools defined",
      hasSearchCodebase && hasFindFiles && hasAnalyzeDeps && hasFileHistory,
      [hasSearchCodebase, hasFindFiles, hasAnalyzeDeps, hasFileHistory].every(Boolean)
        ? "All tools present"
        : `Missing: ${[
            !hasSearchCodebase && "search_codebase",
            !hasFindFiles && "find_files_by_pattern",
            !hasAnalyzeDeps && "analyze_dependencies",
            !hasFileHistory && "get_file_history",
          ]
            .filter(Boolean)
            .join(", ")}`,
      "D2",
      "Task 2.1"
    )
  );

  const descriptions = extractToolDescriptions(source);
  const descCheck = checkMinDescriptionLength(descriptions, 80);
  results.push(
    check(
      "All tool descriptions exceed 80 characters",
      descCheck.allPass && descriptions.length >= 4,
      descCheck.allPass
        ? `All ${descriptions.length} descriptions are detailed enough`
        : `${descCheck.failures.length} descriptions are too short (<80 chars). Include purpose, inputs, outputs, and boundaries.`,
      "D2",
      "Task 2.1"
    )
  );

  const descWords = descriptions.map((d) => new Set(d.toLowerCase().split(/\s+/)));
  let overlapCount = 0;
  for (let i = 0; i < descWords.length; i++) {
    for (let j = i + 1; j < descWords.length; j++) {
      const intersection = [...descWords[i]].filter((w) => descWords[j].has(w) && w.length > 4);
      const similarity = intersection.length / Math.min(descWords[i].size, descWords[j].size);
      if (similarity > 0.6) overlapCount++;
    }
  }
  results.push(
    check(
      "Tool descriptions are sufficiently differentiated",
      overlapCount === 0,
      overlapCount === 0
        ? "No high-similarity description pairs found"
        : `${overlapCount} tool description pair(s) share >60% significant words. Differentiate purpose and boundaries.`,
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
        ? "Found isError: true in tool implementations"
        : "Tools must return { isError: true, content: [...] } for error cases",
      "D2",
      "Task 2.2"
    )
  );

  const hasErrorCategory = containsPattern(source, /errorCategory/);
  const hasIsRetryable = containsPattern(source, /isRetryable/);
  results.push(
    check(
      "Error responses include errorCategory and isRetryable",
      hasErrorCategory && hasIsRetryable,
      hasErrorCategory && hasIsRetryable
        ? "Both errorCategory and isRetryable found"
        : `Missing: ${[!hasErrorCategory && "errorCategory", !hasIsRetryable && "isRetryable"].filter(Boolean).join(", ")}`,
      "D2",
      "Task 2.2"
    )
  );

  // ------------------------------------------------------------------
  // D2 Task 2.4: MCP configuration with env expansion
  // ------------------------------------------------------------------
  const mcpConfigExists = fileExists(MCP_CONFIG_PATH);
  results.push(
    check(
      "mcp-config.json exists",
      mcpConfigExists,
      mcpConfigExists
        ? "MCP configuration file found"
        : "Create mcp-config.json with project-level MCP server configuration",
      "D2",
      "Task 2.4"
    )
  );

  if (mcpConfigExists) {
    let mcpSource: string;
    try {
      mcpSource = await readSourceFile(MCP_CONFIG_PATH);
    } catch {
      mcpSource = "";
    }

    const hasEnvExpansion = containsPattern(mcpSource, /\$\{[A-Z_]+\}/);
    results.push(
      check(
        "MCP config uses ${ENV_VAR} expansion for credentials",
        hasEnvExpansion,
        hasEnvExpansion
          ? "Environment variable expansion found"
          : "Must use ${ENV_VAR} syntax for credentials (e.g., ${GITHUB_TOKEN})",
        "D2",
        "Task 2.4"
      )
    );

    const serverCount = countMatches(mcpSource, /"command"\s*:/);
    results.push(
      check(
        "MCP config defines 2+ server configurations",
        serverCount >= 2,
        serverCount >= 2
          ? `Found ${serverCount} server configurations`
          : `Found only ${serverCount} server(s), need at least 2`,
        "D2",
        "Task 2.4"
      )
    );
  } else {
    results.push(check("MCP config env expansion", false, "Cannot check — file missing", "D2", "Task 2.4"));
    results.push(check("MCP config server count", false, "Cannot check — file missing", "D2", "Task 2.4"));
  }

  // ------------------------------------------------------------------
  // D2 Task 2.5: Built-in tool selection knowledge
  // ------------------------------------------------------------------
  const hasGrepExplanation = containsPattern(source, /Grep\s*[-—:]/i) || containsPattern(source, /Grep.*content|content.*Grep/i);
  const hasGlobExplanation = containsPattern(source, /Glob\s*[-—:]/i) || containsPattern(source, /Glob.*pattern|pattern.*Glob|Glob.*name|name.*Glob/i);
  results.push(
    check(
      "Documents when to use Grep (content search)",
      hasGrepExplanation,
      hasGrepExplanation
        ? "Grep usage explanation found"
        : "Must explain that Grep is for searching file CONTENTS (function names, errors, imports)",
      "D2",
      "Task 2.5"
    )
  );
  results.push(
    check(
      "Documents when to use Glob (file pattern matching)",
      hasGlobExplanation,
      hasGlobExplanation
        ? "Glob usage explanation found"
        : "Must explain that Glob is for finding files by NAME/EXTENSION patterns",
      "D2",
      "Task 2.5"
    )
  );

  // ------------------------------------------------------------------
  // Zod schemas and CallToolResult
  // ------------------------------------------------------------------
  const hasZodSchemas = containsPattern(source, /z\.object|z\.string|z\.number/);
  results.push(
    check(
      "Tool input schemas use Zod validation",
      hasZodSchemas,
      hasZodSchemas
        ? "Zod schema usage found in tool definitions"
        : "Tool input schemas must use Zod (z.object, z.string, etc.)",
      "D2",
      "Task 2.1"
    )
  );

  const hasContentArray = containsPattern(source, /content\s*:\s*\[/);
  results.push(
    check(
      "Tools return proper CallToolResult with content arrays",
      hasContentArray,
      hasContentArray
        ? "CallToolResult content arrays found"
        : "Tools must return { content: [{ type: 'text', text: '...' }] }",
      "D2",
      "Task 2.1"
    )
  );

  // ------------------------------------------------------------------
  // createSdkMcpServer usage
  // ------------------------------------------------------------------
  const hasCreateServer = containsPattern(source, /createSdkMcpServer\s*\(/);
  results.push(
    check(
      "Uses createSdkMcpServer for in-process MCP server",
      hasCreateServer,
      hasCreateServer
        ? "createSdkMcpServer found"
        : "Must use createSdkMcpServer() to create an in-process MCP server",
      "D2",
      "Task 2.4"
    )
  );

  return buildSuite("03 - MCP Tools & Dev Productivity", results);
}

export const verifier: ExerciseVerifier = {
  name: "03 - MCP Tools & Dev Productivity",
  run: runChecks,
};
