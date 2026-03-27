import { query, createSdkMcpServer, tool } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod/v4";

// ============================================================
// BUILT-IN TOOL SELECTION GUIDE
// ============================================================
// Understanding when to use built-in tools vs custom MCP tools is a key exam topic.
//
// TODO: For each built-in tool below, write a comment explaining WHEN to use it
// and what distinguishes it from the custom tools you'll define.
//
// Built-in tools:
//   Grep  — TODO: When do you use Grep? What does it search?
//   Glob  — TODO: When do you use Glob? What does it match?
//   Read  — TODO: When do you use Read?
//   Write — TODO: When do you use Write?
//   Edit  — TODO: When do you use Edit vs Read+Write?
//   Bash  — TODO: When do you use Bash?

// ============================================================
// CUSTOM MCP TOOL DEFINITIONS
// ============================================================
// TODO: Create 4+ custom MCP tools using createSdkMcpServer() and tool().
//
// Each tool must have:
//   - Name that clearly indicates function (no generic names)
//   - Description >80 chars with: purpose, input format, output format, when to use vs alternatives
//   - Zod input schema with proper types and optional fields
//   - Proper CallToolResult return with content array
//   - Structured error handling with isError, errorCategory, isRetryable
//
// Tools to implement:
//   1. search_codebase — Search file CONTENTS (like Grep but with richer context)
//   2. find_files_by_pattern — Find files by NAME pattern (like Glob but with metadata)
//   3. analyze_dependencies — Map import/require dependency trees
//   4. get_file_history — Git history for a specific file

const devToolsServer = createSdkMcpServer({
  name: "dev-tools",
  version: "1.0.0",
  tools: [
    // TODO: Implement search_codebase tool
    // Description must explain: searches file contents (not names), returns matching lines
    // with file paths and line numbers. Explain when to use this vs built-in Grep.

    // TODO: Implement find_files_by_pattern tool
    // Description must explain: finds files by name/extension pattern (not content),
    // returns sorted file paths. Explain when to use this vs built-in Glob.

    // TODO: Implement analyze_dependencies tool
    // Description must explain: analyzes import/require statements, maps dependency tree.
    // No built-in equivalent — explain what unique capability this provides.

    // TODO: Implement get_file_history tool
    // Description must explain: retrieves git commit history for a file.
    // Could use Bash, but this provides structured output vs raw git log.
  ],
});

// ============================================================
// MCP CONFIGURATION
// ============================================================
// TODO: Create the mcp-config.json file in this directory with:
//   - At least 2 server configurations
//   - Environment variable expansion using ${ENV_VAR} syntax
//   - Proper command + args format for stdio transport
//
// Example structure (create as mcp-config.json):
// {
//   "mcpServers": {
//     "dev-tools": {
//       "command": "node",
//       "args": ["./dev-tools-server.js"],
//       "env": { "API_KEY": "${DEV_TOOLS_API_KEY}" }
//     },
//     "github": {
//       "command": "npx",
//       "args": ["-y", "@modelcontextprotocol/server-github"],
//       "env": { "GITHUB_TOKEN": "${GITHUB_TOKEN}" }
//     }
//   }
// }

// ============================================================
// AGENT CONFIGURATION
// ============================================================

const systemPrompt = `
You are a developer productivity assistant that helps engineers explore and understand codebases.

When a developer asks you to explore a codebase, follow this strategy:
1. Start with Grep to find entry points (main functions, exports, route definitions)
2. Use Read to follow imports and trace code flows from those entry points
3. Use Glob to find files matching naming patterns (e.g., **/*.test.tsx for all tests)
4. Use custom MCP tools for deeper analysis (dependency trees, git history)

Tool selection guide:
- To search CODE CONTENT (function names, error messages, imports): use Grep or search_codebase
- To find FILES BY NAME pattern (*.test.tsx, config.*): use Glob or find_files_by_pattern
- To read a FULL FILE: use Read
- To make TARGETED EDITS with unique anchor text: use Edit
- To REPLACE ENTIRE FILE or when Edit anchor isn't unique: use Read + Write
- To understand DEPENDENCY STRUCTURE: use analyze_dependencies
- To see FILE CHANGE HISTORY: use get_file_history
- To run SHELL COMMANDS (build, test, git): use Bash

Build understanding incrementally. Don't read all files upfront — discover structure
through targeted searches, then follow the most relevant paths.
`;

// ============================================================
// MAIN FUNCTION
// ============================================================

async function runDevAssistant(task: string) {
  // TODO: Call query() with:
  //   - prompt: the task
  //   - options.systemPrompt: systemPrompt
  //   - options.mcpServers: { "dev-tools": devToolsServer }
  //   - options.allowedTools: built-in tools + MCP tools
  //   - options.permissionMode: "bypassPermissions"
  //   - options.allowDangerouslySkipPermissions: true

  // TODO: Stream and handle results

  return "TODO: Implement dev assistant";
}

// Run if executed directly
runDevAssistant("Explore this codebase and explain the architecture").then((result) => {
  console.log("\nResult:", result);
});

export { runDevAssistant, devToolsServer, systemPrompt };
