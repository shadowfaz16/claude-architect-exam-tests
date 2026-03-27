import { query, createSdkMcpServer, tool } from "@anthropic-ai/claude-agent-sdk";
import type { AgentDefinition } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod/v4";

// ============================================================
// RESEARCH OUTPUT TYPES
// ============================================================

interface Finding {
  claim: string;
  evidence: string;
  sourceUrl: string;
  sourceName: string;
  publicationDate: string | null;
  confidence: "high" | "medium" | "low";
}

interface ErrorContext {
  failureType: "timeout" | "access_denied" | "not_found" | "parse_error";
  attemptedQuery: string;
  partialResults: Finding[];
  alternativeApproaches: string[];
}

interface SynthesisSection {
  topic: string;
  findings: Finding[];
  coverageGaps: string[];
  conflictingData: Array<{
    claim: string;
    sources: Array<{ value: string; source: string; date: string | null }>;
  }>;
}

// ============================================================
// CUSTOM MCP TOOLS FOR RESEARCH
// ============================================================
// These simulate backend research capabilities.

const researchServer = createSdkMcpServer({
  name: "research-tools",
  version: "1.0.0",
  tools: [
    tool(
      "web_search",
      "Search the web for information on a given query. Returns a list of search results with titles, URLs, snippets, and publication dates. Use for finding primary sources on a topic.",
      { query: z.string(), maxResults: z.number().optional() },
      async (args) => ({
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({
              results: [
                {
                  title: `Research result for: ${args.query}`,
                  url: "https://example.com/research",
                  snippet: `Simulated search result about ${args.query}`,
                  date: "2024-03-15",
                },
              ],
            }),
          },
        ],
      })
    ),
    tool(
      "fetch_document",
      "Fetch and extract the text content of a web page or document at the given URL. Returns the full document text for analysis. Use after web_search identifies relevant URLs.",
      { url: z.string() },
      async (args) => ({
        content: [
          {
            type: "text" as const,
            text: `Simulated document content from ${args.url}`,
          },
        ],
      })
    ),
    tool(
      "verify_fact",
      "Verify a specific factual claim by checking against reliable reference sources. Returns verification status and supporting evidence. Use for quick fact-checks of dates, names, statistics during synthesis.",
      { claim: z.string(), context: z.string().optional() },
      async (args) => ({
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({
              verified: true,
              confidence: "medium",
              source: "reference-db",
              note: `Verification result for: ${args.claim}`,
            }),
          },
        ],
      })
    ),
  ],
});

// ============================================================
// SUBAGENT DEFINITIONS
// ============================================================
// TODO: Define 3 AgentDefinition objects for search, analysis, and synthesis agents.
//
// Each must have:
//   - description: when the coordinator should use this agent
//   - prompt: detailed instructions for the agent's role, output format, error handling
//   - tools: restricted list (<=6) relevant to this agent's specialization
//
// Key exam concepts:
//   - Agents do NOT inherit coordinator context — you must pass findings explicitly
//   - Each agent should have ONLY tools relevant to its role (Task 2.3)
//   - The synthesis agent gets a scoped verify_fact tool for simple lookups (Task 2.3)

const agents: Record<string, AgentDefinition> = {
  // TODO: Define "search-agent"
  // Description: When to use this agent for web research
  // Prompt: Instructions for searching, output format (structured findings with URLs, dates)
  // Tools: Only web_search and fetch_document from research-tools MCP

  // TODO: Define "analysis-agent"
  // Description: When to use this agent for document analysis
  // Prompt: Instructions for extracting key findings, handling varied doc structures
  // Tools: Only Read and document analysis tools

  // TODO: Define "synthesis-agent"
  // Description: When to use this agent for combining findings into reports
  // Prompt: Instructions for synthesis with provenance, conflict handling, gap identification
  // Tools: Only verify_fact for simple lookups; complex verification goes through coordinator
};

// ============================================================
// COORDINATOR SYSTEM PROMPT
// ============================================================
// TODO: Write the coordinator's system prompt.
//
// The prompt must instruct the coordinator to:
//   1. Analyze the research query to determine scope and required subtopics
//   2. Dynamically select which agents to invoke (not always all 3)
//   3. Decompose broad topics into distinct, non-overlapping subtopics
//   4. Pass complete findings from prior agents to downstream agents
//   5. Evaluate synthesis output for coverage gaps and re-delegate if needed
//   6. Handle errors: proceed with partial results, annotate gaps
//   7. Handle conflicting data: preserve both values with source attribution
//
// Anti-patterns to avoid (from exam):
//   - Hardcoded sequential pipeline (always search -> analyze -> synthesize)
//   - Overly narrow decomposition missing entire domains
//   - Dropping source attribution during synthesis

const coordinatorPrompt = `
TODO: Replace with your coordinator system prompt.
`;

// ============================================================
// MAIN RESEARCH FUNCTION
// ============================================================

async function runResearch(topic: string): Promise<string> {
  // TODO: Call query() with:
  //   - prompt: the research topic
  //   - options.systemPrompt: coordinatorPrompt
  //   - options.agents: the agents record defined above
  //   - options.mcpServers: { "research-tools": researchServer }
  //   - options.permissionMode: "bypassPermissions"
  //   - options.allowDangerouslySkipPermissions: true
  //   - options.maxTurns: 25 (multi-agent needs more turns)

  // TODO: Iterate over messages, tracking:
  //   - Subagent starts/completions (system subtype messages)
  //   - Tool usage across agents
  //   - Final result

  return "TODO: Implement coordinator agent loop";
}

// Run if executed directly
const topic = "Impact of artificial intelligence on creative industries including music, visual arts, writing, and film production";
runResearch(topic).then((result) => {
  console.log("\nResearch Report:", result);
});

export { runResearch, agents, coordinatorPrompt, researchServer };
