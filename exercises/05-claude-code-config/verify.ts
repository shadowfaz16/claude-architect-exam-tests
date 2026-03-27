import { join } from "node:path";
import {
  check,
  buildSuite,
  readSourceFile,
  fileExists,
  containsPattern,
  hasYamlFrontmatter,
  extractYamlFrontmatter,
  type CheckResult,
  type CheckSuite,
} from "../shared/checker.js";
import type { ExerciseVerifier } from "../shared/test-harness.js";

const SOLUTION_DIR = join(import.meta.dirname!, "solution");

function solutionPath(...segments: string[]): string {
  return join(SOLUTION_DIR, ...segments);
}

async function safeReadFile(path: string): Promise<string | null> {
  try {
    return await readSourceFile(path);
  } catch {
    return null;
  }
}

async function runChecks(): Promise<CheckSuite> {
  const results: CheckResult[] = [];

  // ------------------------------------------------------------------
  // D3 Task 3.1: Root CLAUDE.md
  // ------------------------------------------------------------------
  const rootClaudeMd = solutionPath("CLAUDE.md");
  const rootExists = fileExists(rootClaudeMd);
  results.push(
    check(
      "Root CLAUDE.md exists",
      rootExists,
      rootExists
        ? "Found solution/CLAUDE.md"
        : "Create CLAUDE.md at solution/ root with project-wide standards",
      "D3",
      "Task 3.1"
    )
  );

  if (rootExists) {
    const content = await safeReadFile(rootClaudeMd);
    const hasContent = !!content && content.length > 50;
    results.push(
      check(
        "Root CLAUDE.md has substantial content",
        hasContent,
        hasContent
          ? `Root CLAUDE.md is ${content!.length} chars`
          : "Root CLAUDE.md should contain project-wide coding standards",
        "D3",
        "Task 3.1"
      )
    );

    const hasImport = !!content && containsPattern(content, /@import/);
    results.push(
      check(
        "Root CLAUDE.md uses @import syntax",
        hasImport,
        hasImport
          ? "@import found in root CLAUDE.md"
          : "Use @import to reference external standards files for modular configuration",
        "D3",
        "Task 3.1"
      )
    );
  }

  // ------------------------------------------------------------------
  // D3 Task 3.3: Path-scoped rules in .claude/rules/
  // ------------------------------------------------------------------
  const rulesDir = solutionPath(".claude", "rules");

  const testingRulesPath = solutionPath(".claude", "rules", "testing.md");
  const testingExists = fileExists(testingRulesPath);
  results.push(
    check(
      ".claude/rules/testing.md exists",
      testingExists,
      testingExists
        ? "Testing rules file found"
        : "Create .claude/rules/testing.md with test file conventions",
      "D3",
      "Task 3.3"
    )
  );

  if (testingExists) {
    const content = await safeReadFile(testingRulesPath);
    if (content) {
      const hasFrontmatter = hasYamlFrontmatter(content);
      results.push(
        check(
          "testing.md has YAML frontmatter",
          hasFrontmatter,
          hasFrontmatter
            ? "YAML frontmatter found"
            : "Must start with ---\\n...\\n--- YAML frontmatter block",
          "D3",
          "Task 3.3"
        )
      );

      const fm = extractYamlFrontmatter(content);
      const hasPaths = !!fm && "paths" in fm;
      results.push(
        check(
          "testing.md frontmatter has paths field",
          hasPaths,
          hasPaths
            ? `paths: ${JSON.stringify(fm!.paths)}`
            : "Frontmatter must include 'paths:' with glob patterns",
          "D3",
          "Task 3.3"
        )
      );

      const hasTestGlob =
        hasPaths &&
        Array.isArray(fm!.paths) &&
        (fm!.paths as string[]).some((p: string) => p.includes("*.test."));
      results.push(
        check(
          "testing.md paths target test files (*.test.*)",
          !!hasTestGlob,
          hasTestGlob
            ? "Test file glob patterns found"
            : "paths must include glob patterns like '**/*.test.ts' or '**/*.test.tsx'",
          "D3",
          "Task 3.3"
        )
      );
    }
  }

  const apiRulesPath = solutionPath(".claude", "rules", "api-conventions.md");
  const apiRulesExist = fileExists(apiRulesPath);
  results.push(
    check(
      ".claude/rules/api-conventions.md exists",
      apiRulesExist,
      apiRulesExist
        ? "API conventions rules file found"
        : "Create .claude/rules/api-conventions.md with API handler patterns",
      "D3",
      "Task 3.3"
    )
  );

  if (apiRulesExist) {
    const content = await safeReadFile(apiRulesPath);
    if (content) {
      const fm = extractYamlFrontmatter(content);
      const hasApiPath =
        !!fm &&
        Array.isArray(fm.paths) &&
        (fm.paths as string[]).some((p: string) => p.includes("api"));
      results.push(
        check(
          "api-conventions.md paths target API directory",
          !!hasApiPath,
          hasApiPath
            ? "API path glob found"
            : "paths must include pattern targeting packages/api/ (e.g., 'packages/api/**/*')",
          "D3",
          "Task 3.3"
        )
      );
    }
  }

  const terraformRulesPath = solutionPath(".claude", "rules", "terraform.md");
  const terraformExists = fileExists(terraformRulesPath);
  results.push(
    check(
      ".claude/rules/terraform.md exists",
      terraformExists,
      terraformExists
        ? "Terraform rules file found"
        : "Create .claude/rules/terraform.md with infrastructure code rules",
      "D3",
      "Task 3.3"
    )
  );

  if (terraformExists) {
    const content = await safeReadFile(terraformRulesPath);
    if (content) {
      const fm = extractYamlFrontmatter(content);
      const hasTfPath =
        !!fm &&
        Array.isArray(fm.paths) &&
        (fm.paths as string[]).some((p: string) => p.includes("infra") || p.includes(".tf"));
      results.push(
        check(
          "terraform.md paths target infrastructure files",
          !!hasTfPath,
          hasTfPath
            ? "Terraform path glob found"
            : "paths must include pattern targeting infra/ (e.g., 'infra/**/*.tf')",
          "D3",
          "Task 3.3"
        )
      );
    }
  }

  // ------------------------------------------------------------------
  // D3 Task 3.2: Custom command in .claude/commands/
  // ------------------------------------------------------------------
  const reviewCommandPath = solutionPath(".claude", "commands", "review.md");
  const reviewExists = fileExists(reviewCommandPath);
  results.push(
    check(
      ".claude/commands/review.md exists",
      reviewExists,
      reviewExists
        ? "Review command found"
        : "Create .claude/commands/review.md as a project-scoped slash command",
      "D3",
      "Task 3.2"
    )
  );

  if (reviewExists) {
    const content = await safeReadFile(reviewCommandPath);
    const hasContent = !!content && content.length > 30;
    results.push(
      check(
        "Review command has substantive instructions",
        hasContent,
        hasContent
          ? `Review command is ${content!.length} chars`
          : "Command file must contain instructions for the review workflow",
        "D3",
        "Task 3.2"
      )
    );
  }

  // ------------------------------------------------------------------
  // D3 Task 3.2: Skill with frontmatter
  // ------------------------------------------------------------------
  const skillPath = solutionPath(".claude", "skills", "explore-codebase", "SKILL.md");
  const skillExists = fileExists(skillPath);
  results.push(
    check(
      ".claude/skills/explore-codebase/SKILL.md exists",
      skillExists,
      skillExists
        ? "Exploration skill found"
        : "Create .claude/skills/explore-codebase/SKILL.md with skill instructions",
      "D3",
      "Task 3.2"
    )
  );

  if (skillExists) {
    const content = await safeReadFile(skillPath);
    if (content) {
      const hasFrontmatter = hasYamlFrontmatter(content);
      results.push(
        check(
          "Skill has YAML frontmatter",
          hasFrontmatter,
          hasFrontmatter
            ? "YAML frontmatter found"
            : "SKILL.md must have YAML frontmatter with context, allowed-tools, argument-hint",
          "D3",
          "Task 3.2"
        )
      );

      const hasContextFork = containsPattern(content, /context\s*:\s*fork/);
      results.push(
        check(
          "Skill uses context: fork",
          hasContextFork,
          hasContextFork
            ? "context: fork found"
            : "Must include 'context: fork' to run in isolated sub-agent context",
          "D3",
          "Task 3.2"
        )
      );

      const hasAllowedTools = containsPattern(content, /allowed-tools\s*:/);
      results.push(
        check(
          "Skill specifies allowed-tools",
          hasAllowedTools,
          hasAllowedTools
            ? "allowed-tools restriction found"
            : "Must include 'allowed-tools:' to restrict tool access during skill execution",
          "D3",
          "Task 3.2"
        )
      );

      const hasArgumentHint = containsPattern(content, /argument-hint\s*:/);
      results.push(
        check(
          "Skill specifies argument-hint",
          hasArgumentHint,
          hasArgumentHint
            ? "argument-hint found"
            : "Must include 'argument-hint:' to prompt for input when invoked without arguments",
          "D3",
          "Task 3.2"
        )
      );
    }
  }

  // ------------------------------------------------------------------
  // D3 Task 3.1: Directory-level CLAUDE.md
  // ------------------------------------------------------------------
  const webClaudeMd = solutionPath("packages", "web", "CLAUDE.md");
  const webExists = fileExists(webClaudeMd);
  results.push(
    check(
      "packages/web/CLAUDE.md exists (directory-level config)",
      webExists,
      webExists
        ? "Frontend-specific CLAUDE.md found"
        : "Create packages/web/CLAUDE.md with frontend conventions",
      "D3",
      "Task 3.1"
    )
  );

  if (webExists) {
    const content = await safeReadFile(webClaudeMd);
    const hasImport = !!content && containsPattern(content, /@import/);
    results.push(
      check(
        "packages/web/CLAUDE.md uses @import",
        hasImport,
        hasImport
          ? "@import found in web CLAUDE.md"
          : "Should use @import to include ../../standards/react-patterns.md",
        "D3",
        "Task 3.1"
      )
    );
  }

  // ------------------------------------------------------------------
  // Importable standards file
  // ------------------------------------------------------------------
  const standardsPath = solutionPath("standards", "react-patterns.md");
  const standardsExist = fileExists(standardsPath);
  results.push(
    check(
      "standards/react-patterns.md exists (importable standards)",
      standardsExist,
      standardsExist
        ? "Importable standards file found"
        : "Create standards/react-patterns.md as a reusable standards file",
      "D3",
      "Task 3.1"
    )
  );

  // ------------------------------------------------------------------
  // D3 Task 3.4: Understanding questions
  // ------------------------------------------------------------------
  const answersPath = solutionPath("answers.md");
  const answersExist = fileExists(answersPath);
  results.push(
    check(
      "answers.md exists with scenario answers",
      answersExist,
      answersExist
        ? "Answers file found"
        : "Create solution/answers.md answering the understanding questions from the README",
      "D3",
      "Task 3.4"
    )
  );

  if (answersExist) {
    const content = await safeReadFile(answersPath);
    const hasSubstance = !!content && content.length > 200;
    results.push(
      check(
        "answers.md has substantial responses",
        hasSubstance,
        hasSubstance
          ? `Answers file is ${content!.length} chars`
          : "answers.md should contain thoughtful answers to all 4 understanding questions",
        "D3",
        "Task 3.4"
      )
    );
  }

  return buildSuite("05 - Claude Code Configuration", results);
}

export const verifier: ExerciseVerifier = {
  name: "05 - Claude Code Configuration",
  run: runChecks,
};
