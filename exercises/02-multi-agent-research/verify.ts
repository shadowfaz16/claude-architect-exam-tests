import { join } from "node:path";
import {
  check,
  buildSuite,
  readSourceFile,
  containsPattern,
  countMatches,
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
    results.push(check("File exists", false, "solution.ts not found.", "D1"));
    return buildSuite("02 - Multi-Agent Research System", results);
  }

  // ------------------------------------------------------------------
  // D1 Task 1.3: AgentDefinition subagents
  // ------------------------------------------------------------------
  const agentDefPattern = /["'`](search-agent|analysis-agent|synthesis-agent)["'`]\s*:/g;
  const agentDefs = [...source.matchAll(agentDefPattern)];
  const agentNames = agentDefs.map((m) => m[1]);

  results.push(
    check(
      "Defines 3 named AgentDefinition subagents",
      agentNames.length >= 3,
      agentNames.length >= 3
        ? `Found agents: ${agentNames.join(", ")}`
        : `Found only ${agentNames.length} agent definitions. Need search-agent, analysis-agent, synthesis-agent.`,
      "D1",
      "Task 1.3"
    )
  );

  const hasDescription = countMatches(source, /description\s*:\s*["'`]/);
  results.push(
    check(
      "Each agent has a description field",
      hasDescription >= 3,
      hasDescription >= 3
        ? `Found ${hasDescription} description fields`
        : `Found only ${hasDescription} description fields, need at least 3 (one per agent)`,
      "D1",
      "Task 1.3"
    )
  );

  const hasPrompt = countMatches(source, /prompt\s*:\s*["'`]/);
  results.push(
    check(
      "Each agent has a prompt field",
      hasPrompt >= 3,
      hasPrompt >= 3
        ? `Found ${hasPrompt} prompt fields`
        : `Found only ${hasPrompt} prompt fields, need at least 3`,
      "D1",
      "Task 1.3"
    )
  );

  // ------------------------------------------------------------------
  // D2 Task 2.3: Scoped tool distribution
  // ------------------------------------------------------------------
  const toolsArrays = [...source.matchAll(/tools\s*:\s*\[([\s\S]*?)\]/g)];
  const agentToolSets = toolsArrays.map((m) => {
    const items = m[1].match(/["'`]([^"'`]+)["'`]/g) ?? [];
    return items.map((i) => i.replace(/["'`]/g, ""));
  });

  const allSmallSets = agentToolSets.every((set) => set.length <= 6);
  results.push(
    check(
      "Each agent has <=6 tools (not over-provisioned)",
      agentToolSets.length >= 3 && allSmallSets,
      allSmallSets
        ? `Tool sets are properly scoped: ${agentToolSets.map((s) => s.length).join(", ")} tools each`
        : "At least one agent has >6 tools. Restrict each agent to only role-relevant tools.",
      "D2",
      "Task 2.3"
    )
  );

  const toolSetsAsStrings = agentToolSets.map((s) => s.sort().join(","));
  const allDistinct = new Set(toolSetsAsStrings).size === toolSetsAsStrings.length;
  results.push(
    check(
      "Agent tool sets are distinct (different specializations)",
      agentToolSets.length >= 2 && allDistinct,
      allDistinct
        ? "Each agent has a unique tool set"
        : "Multiple agents share identical tool sets. Each agent should have tools matching its specialization.",
      "D2",
      "Task 2.3"
    )
  );

  const synthesisHasVerifyFact = containsPattern(
    source,
    /synthesis[\s\S]*?tools\s*:\s*\[[\s\S]*?verify_fact/
  );
  results.push(
    check(
      "Synthesis agent has scoped verify_fact tool",
      synthesisHasVerifyFact,
      synthesisHasVerifyFact
        ? "verify_fact found in synthesis agent tools"
        : "Synthesis agent should have a scoped verify_fact tool for simple lookups (Task 2.3)",
      "D2",
      "Task 2.3"
    )
  );

  // ------------------------------------------------------------------
  // D1 Task 1.2: Coordinator dynamic decomposition
  // ------------------------------------------------------------------
  const coordPromptMatch = source.match(/coordinatorPrompt\s*=\s*`([\s\S]*?)`/);
  const coordPrompt = coordPromptMatch?.[1] ?? "";
  const hasNonTodoPrompt = coordPrompt.length > 100 && !coordPrompt.includes("TODO");

  results.push(
    check(
      "Coordinator prompt is defined and substantial",
      hasNonTodoPrompt,
      hasNonTodoPrompt
        ? `Coordinator prompt is ${coordPrompt.length} chars`
        : "Coordinator prompt is missing or still contains TODO placeholder",
      "D1",
      "Task 1.2"
    )
  );

  const hasDynamicDecomp = /decompos|analyz.*query|determine.*scope|select.*agent|which.*agent/i.test(coordPrompt);
  results.push(
    check(
      "Coordinator prompt instructs dynamic task decomposition",
      hasDynamicDecomp,
      hasDynamicDecomp
        ? "Dynamic decomposition instructions found"
        : "Prompt should instruct the coordinator to analyze the query and dynamically select agents, not follow a fixed pipeline",
      "D1",
      "Task 1.2"
    )
  );

  const hasGapEvaluation = /gap|coverage|missing|incomplete|re-delegat/i.test(coordPrompt);
  results.push(
    check(
      "Coordinator evaluates for coverage gaps",
      hasGapEvaluation,
      hasGapEvaluation
        ? "Gap evaluation instructions found"
        : "Coordinator must evaluate synthesis output for gaps and re-delegate if needed",
      "D1",
      "Task 1.2"
    )
  );

  // ------------------------------------------------------------------
  // D5 Task 5.6: Provenance and source attribution
  // ------------------------------------------------------------------
  const hasSourceAttribution = containsAll(source, [
    /source[Uu]rl|sourceUrl|source_url/,
    /claim|finding/i,
  ]);
  results.push(
    check(
      "Structured output includes source attribution fields",
      hasSourceAttribution,
      hasSourceAttribution
        ? "Source attribution fields found (sourceUrl + claim)"
        : "Subagent output must include claim-source mappings with URLs and dates (Task 5.6)",
      "D5",
      "Task 5.6"
    )
  );

  const hasDateField = containsPattern(source, /publicationDate|publication_date|date/);
  results.push(
    check(
      "Structured output includes publication/collection dates",
      hasDateField,
      hasDateField
        ? "Date fields found in output types"
        : "Findings must include publication dates for temporal interpretation (Task 5.6)",
      "D5",
      "Task 5.6"
    )
  );

  const hasConflictHandling = containsPattern(source, /conflict|disagree|contested|both.*value/i);
  results.push(
    check(
      "Handles conflicting data with source attribution",
      hasConflictHandling,
      hasConflictHandling
        ? "Conflict handling logic/types found"
        : "Must handle conflicting sources by preserving both values with attribution (Task 5.6)",
      "D5",
      "Task 5.6"
    )
  );

  // ------------------------------------------------------------------
  // D5 Task 5.3: Error propagation
  // ------------------------------------------------------------------
  const hasErrorContext = containsPattern(source, /ErrorContext|failureType|partialResults/);
  results.push(
    check(
      "Defines structured error context for propagation",
      hasErrorContext,
      hasErrorContext
        ? "ErrorContext type/fields found"
        : "Must define structured error context with failureType, attemptedQuery, partialResults (Task 5.3)",
      "D5",
      "Task 5.3"
    )
  );

  const hasAlternativeApproaches = containsPattern(source, /alternativeApproach|alternative/i);
  results.push(
    check(
      "Error context includes alternative approaches",
      hasAlternativeApproaches,
      hasAlternativeApproaches
        ? "Alternative approaches field found"
        : "Error context should suggest alternative approaches for coordinator recovery (Task 5.3)",
      "D5",
      "Task 5.3"
    )
  );

  // ------------------------------------------------------------------
  // D1 Task 1.3: Agent invocation via query()
  // ------------------------------------------------------------------
  const hasQueryWithAgents = containsAll(source, [/query\s*\(/, /agents\s*:/]);
  results.push(
    check(
      "Passes agents to query() options",
      hasQueryWithAgents,
      hasQueryWithAgents
        ? "agents configuration found in query() call"
        : "Must pass agents record to query() options for subagent support",
      "D1",
      "Task 1.3"
    )
  );

  const hasMcpInQuery = containsPattern(source, /mcpServers\s*:/);
  results.push(
    check(
      "MCP servers passed to query()",
      hasMcpInQuery,
      hasMcpInQuery
        ? "mcpServers found in query options"
        : "Must pass mcpServers in query options so agents can access research tools",
      "D2",
      "Task 2.4"
    )
  );

  return buildSuite("02 - Multi-Agent Research System", results);
}

export const verifier: ExerciseVerifier = {
  name: "02 - Multi-Agent Research System",
  run: runChecks,
};
