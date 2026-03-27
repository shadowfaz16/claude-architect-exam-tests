# Exercise 05: Claude Code Configuration & Workflows

## Domains Covered
- **D3**: Claude Code Configuration & Workflows (20%) — Tasks 3.1, 3.2, 3.3, 3.4, 3.5

## Scenario

You are configuring Claude Code for a multi-package monorepo. The project has:
- A React frontend (`packages/web/`)
- A Node.js API (`packages/api/`)
- Shared utilities (`packages/shared/`)
- Test files spread throughout all packages (`*.test.ts`, `*.test.tsx`)
- Terraform infrastructure code (`infra/`)

Different areas require different coding conventions. You need to set up a complete
Claude Code configuration hierarchy.

## What You Must Build

Create the following files inside the `solution/` directory:

### Required File Structure

```
solution/
├── CLAUDE.md                          (project root config)
├── .claude/
│   ├── rules/
│   │   ├── testing.md                 (test file conventions)
│   │   ├── api-conventions.md         (API handler patterns)
│   │   └── terraform.md               (infrastructure code rules)
│   ├── commands/
│   │   └── review.md                  (team code review command)
│   └── skills/
│       └── explore-codebase/
│           └── SKILL.md               (codebase exploration skill)
├── packages/
│   └── web/
│       └── CLAUDE.md                  (frontend-specific config)
└── standards/
    └── react-patterns.md              (imported by packages/web/CLAUDE.md)
```

### 1. Root CLAUDE.md (`solution/CLAUDE.md`)

Project-wide standards that apply everywhere:
- TypeScript strict mode, no `any`
- Named exports preferred
- ESM modules, no CommonJS
- Use `@import` to reference shared standards files

### 2. Path-scoped rules in `.claude/rules/`

Each file must have YAML frontmatter with `paths:` containing glob patterns:

**testing.md** — Conventions for ALL test files regardless of location:
- `paths: ["**/*.test.ts", "**/*.test.tsx"]`
- Use vitest, describe/it blocks, avoid snapshot tests
- Mock external services, never hit real APIs

**api-conventions.md** — Conventions for API handlers:
- `paths: ["packages/api/**/*"]`
- Validate request bodies with Zod
- Return consistent error shapes
- Use async/await, never callbacks

**terraform.md** — Conventions for infrastructure:
- `paths: ["infra/**/*.tf", "infra/**/*.tfvars"]`
- Use modules for reusable components
- Tag all resources with environment and team labels

### 3. Custom command in `.claude/commands/`

**review.md** — A project-scoped `/review` command:
- Reviews the current file for code quality issues
- Checks adherence to the project's coding standards
- Available to all team members via version control

### 4. Skill in `.claude/skills/`

**explore-codebase/SKILL.md** — A codebase exploration skill with frontmatter:
- `context: fork` — Run in isolated context to prevent verbose output pollution
- `allowed-tools: [Read, Grep, Glob]` — Restrict to read-only tools
- `argument-hint: "directory or module to explore"` — Prompt for input
- Instructions for systematic codebase exploration

### 5. Directory-level CLAUDE.md

**packages/web/CLAUDE.md**:
- Frontend-specific conventions (React functional components, Tailwind, etc.)
- Uses `@import` to include `../../standards/react-patterns.md`

### 6. Importable standards file

**standards/react-patterns.md**:
- React component patterns, hook conventions, state management rules
- Referenced via `@import` from the web package CLAUDE.md

## Understanding Questions (Answer in solution/answers.md)

Create `solution/answers.md` and answer these scenario questions:

1. A new team member clones the repo but their Claude Code doesn't follow the testing
   conventions. The senior dev has them in `~/.claude/CLAUDE.md`. What's wrong and how
   to fix it?

2. You need to restructure a monolithic app into microservices. Should you use plan mode
   or direct execution? Why?

3. A developer wants a personal `/quick-fix` command that only they use. Where should
   they put it?

4. Your test conventions need to apply to `*.spec.ts` files across all packages. The files
   are spread through many directories. Should you use subdirectory CLAUDE.md files or
   path-specific rules? Why?

## Verification

Run: `npx tsx runner.ts verify 05`

## Exam Concepts Practiced

| Concept | Task Statement |
|---------|---------------|
| CLAUDE.md hierarchy (user/project/directory) | 3.1 |
| @import for modular configuration | 3.1 |
| .claude/rules/ with YAML frontmatter globs | 3.3 |
| Project-scoped commands in .claude/commands/ | 3.2 |
| Skills with context: fork and allowed-tools | 3.2 |
| Plan mode vs direct execution | 3.4 |
| Iterative refinement patterns | 3.5 |
