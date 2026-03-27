# Exercise 03: Custom MCP Tools & Developer Productivity

## Domains Covered
- **D2**: Tool Design & MCP Integration (18%) — Tasks 2.1, 2.2, 2.4, 2.5
- **D3**: Claude Code Configuration & Workflows (20%) — Task 3.6

## Scenario

You are building developer productivity tools using the Claude Agent SDK. The agent
helps engineers explore unfamiliar codebases, understand legacy systems, and automate
repetitive tasks. You need to create custom MCP tools that complement the built-in
tools (Read, Write, Bash, Grep, Glob) and configure MCP server integration properly.

## What You Must Build

Edit `solution.ts` and create `mcp-config.json` to implement the developer tools.

### Requirements

1. **Create 4+ custom MCP tools** using `createSdkMcpServer()` and `tool()`:
   - `search_codebase` — Searches code content across files (NOT file names). Returns matching
     lines with file paths and line numbers. Distinct from Glob (which finds files by name pattern).
   - `find_files_by_pattern` — Finds files matching a naming convention or extension pattern.
     Returns file paths sorted by relevance. Distinct from Grep (which searches file contents).
   - `analyze_dependencies` — Analyzes import/require statements in a file to map its
     dependency tree. Returns direct and transitive dependencies.
   - `get_file_history` — Retrieves recent git history for a specific file. Returns commits,
     authors, and change summaries.

   Each tool must have:
   - A **detailed description** (>80 characters) that includes purpose, expected input format,
     output format, and when to use it vs similar alternatives
   - Zod-validated input schemas
   - Structured `CallToolResult` responses with proper `content` arrays

2. **Differentiate tools clearly**:
   - No two tools should have overlapping descriptions
   - Each tool name should clearly indicate its function
   - Descriptions should specify when to use THIS tool vs built-in alternatives

3. **Implement structured error responses**:
   - Transient errors (git not available) vs validation errors (invalid path) vs business errors
   - Include `isRetryable` flag and clear descriptions

4. **Create `.mcp.json` configuration** (`mcp-config.json`):
   - Project-level MCP server configuration
   - Use `${ENV_VAR}` expansion syntax for credentials
   - Configure at least 2 servers: one custom, one standard (e.g., GitHub)

5. **Demonstrate built-in tool selection knowledge**:
   - Include comments/documentation explaining when to use each built-in tool
   - Show Grep for content search, Glob for file pattern matching, Read for full files

## Verification

Run: `npx tsx runner.ts verify 03`

## Exam Concepts Practiced

| Concept | Task Statement |
|---------|---------------|
| Writing differentiated tool descriptions | 2.1 |
| Structured MCP error responses with categories | 2.2 |
| MCP server configuration with env expansion | 2.4 |
| Built-in tool selection (Grep vs Glob vs Read) | 2.5 |
| createSdkMcpServer for in-process tools | 2.4 |
