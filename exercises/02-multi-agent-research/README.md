# Exercise 02: Multi-Agent Research System

## Domains Covered
- **D1**: Agentic Architecture & Orchestration (27%) — Tasks 1.2, 1.3, 1.6, 1.7
- **D2**: Tool Design & MCP Integration (18%) — Task 2.3
- **D5**: Context Management & Reliability (15%) — Tasks 5.3, 5.6

## Scenario

You are building a multi-agent research system using the Claude Agent SDK. A coordinator
agent delegates to specialized subagents: one searches the web, one analyzes documents,
and one synthesizes findings into a final report. The system researches topics and produces
comprehensive, cited reports.

## What You Must Build

Edit `solution.ts` to implement the multi-agent system. Replace every `TODO` block.

### Requirements

1. **Define 3 subagents** using `AgentDefinition`:
   - `search-agent` — Finds relevant sources on the web. Tools: web search + URL fetching only.
   - `analysis-agent` — Analyzes documents and extracts key findings. Tools: Read + document analysis only.
   - `synthesis-agent` — Combines findings into a coherent report. Scoped verify_fact tool for simple lookups.

   Each agent must have:
   - A `description` explaining when to use it
   - A `prompt` with role instructions and output format requirements
   - A restricted `tools` array (<=6 tools, only those relevant to its role)

2. **Design the coordinator system prompt** to:
   - Analyze query requirements and dynamically select which subagents to invoke
   - NOT follow a hardcoded pipeline — adapt based on the query complexity
   - Decompose broad topics into distinct subtopics assigned to different agents
   - Evaluate synthesis output for coverage gaps and re-delegate if needed

3. **Implement structured context passing**:
   - Findings from subagents include claim-source mappings (claim, evidence, source URL, date)
   - The coordinator includes prior agent findings when invoking downstream agents
   - Metadata (source URLs, document names, dates) is preserved through synthesis

4. **Handle errors with structured propagation**:
   - Subagent failures return structured context: failure type, attempted query, partial results
   - The coordinator proceeds with partial results and annotates coverage gaps
   - Distinguish access failures from valid empty results

5. **Handle conflicting data**:
   - When sources disagree, preserve both values with source attribution
   - Annotate confidence levels and distinguish well-established from contested findings

## Verification

Run: `npx tsx runner.ts verify 02`

## Exam Concepts Practiced

| Concept | Task Statement |
|---------|---------------|
| Coordinator-subagent hub-and-spoke pattern | 1.2 |
| Subagent spawning via Task tool, context passing | 1.3 |
| Dynamic task decomposition vs fixed pipelines | 1.6 |
| Scoped tool distribution per agent role | 2.3 |
| Structured error propagation across agents | 5.3 |
| Provenance preservation in multi-source synthesis | 5.6 |
