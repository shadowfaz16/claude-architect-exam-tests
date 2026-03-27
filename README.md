# Claude Certified Architect - Exam Practice System

A hands-on practice system for the **Claude Certified Architect - Foundations** certification exam. Contains 6 exercises covering all 5 exam domains, each with starter templates and automated verification.

## Quick Start

```bash
# Check which exercises are ready
npx tsx runner.ts status

# Work on an exercise (edit the solution.ts in its directory)
# Then verify your implementation
npx tsx runner.ts verify 01

# Verify all exercises at once
npx tsx runner.ts verify all
```

## Exercises

| # | Exercise | Domains | Key Concepts |
|---|----------|---------|-------------|
| 01 | Customer Support Agent | D1, D2, D5 | MCP tools, hooks, escalation, agentic loop |
| 02 | Multi-Agent Research | D1, D2, D5 | AgentDefinition, subagents, error propagation, provenance |
| 03 | MCP Tools & Dev Productivity | D2, D3 | Tool descriptions, createSdkMcpServer, .mcp.json config |
| 04 | Structured Data Extraction | D4, D5 | JSON schema output, few-shot, validation-retry, batch API |
| 05 | Claude Code Configuration | D3 | CLAUDE.md hierarchy, rules, commands, skills |
| 06 | CI/CD Pipeline Integration | D3, D4 | Non-interactive mode, multi-pass review, explicit criteria |

## Domain Coverage

- **D1** Agentic Architecture & Orchestration (27%) - Exercises 01, 02
- **D2** Tool Design & MCP Integration (18%) - Exercises 01, 02, 03
- **D3** Claude Code Configuration & Workflows (20%) - Exercises 03, 05, 06
- **D4** Prompt Engineering & Structured Output (20%) - Exercises 04, 06
- **D5** Context Management & Reliability (15%) - Exercises 01, 02, 04

## How It Works

1. Read the exercise README (`exercises/XX-name/README.md`)
2. Edit the starter template (`solution.ts` or create files in `solution/`)
3. Replace every `TODO` block with your implementation
4. Run `npx tsx runner.ts verify XX` to check your work
5. Fix failures until all checks pass

The verifier performs static analysis on your code, checking for:
- Required SDK patterns (hooks, tool definitions, agent configurations)
- Schema design (nullable fields, enums, self-correction patterns)
- Prompt engineering (few-shot examples, explicit criteria, escalation rules)
- Configuration structure (YAML frontmatter, file hierarchy, imports)

## Prerequisites

- Node.js >= 18
- An `ANTHROPIC_API_KEY` in `.env` (for running agents, not required for verification)
- `@anthropic-ai/claude-agent-sdk` (already installed)
