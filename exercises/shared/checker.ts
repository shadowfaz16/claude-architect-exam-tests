import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

export interface CheckResult {
  name: string;
  passed: boolean;
  message: string;
  domain?: string;
  taskStatement?: string;
}

export interface CheckSuite {
  exercise: string;
  results: CheckResult[];
  passed: number;
  failed: number;
  total: number;
}

export function check(
  name: string,
  passed: boolean,
  message: string,
  domain?: string,
  taskStatement?: string
): CheckResult {
  return { name, passed, message, domain, taskStatement };
}

export function containsPattern(source: string, pattern: RegExp): boolean {
  return pattern.test(source);
}

export function countMatches(source: string, pattern: RegExp): number {
  const matches = source.match(new RegExp(pattern.source, "g"));
  return matches?.length ?? 0;
}

export function containsAll(source: string, patterns: RegExp[]): boolean {
  return patterns.every((p) => p.test(source));
}

export function containsAny(source: string, patterns: RegExp[]): boolean {
  return patterns.some((p) => p.test(source));
}

export async function readSourceFile(filePath: string): Promise<string> {
  if (!existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  return readFile(filePath, "utf-8");
}

export function fileExists(filePath: string): boolean {
  return existsSync(filePath);
}

export function extractStringLiterals(source: string): string[] {
  const singleQuoted = [...source.matchAll(/'([^'\\]|\\.)*'/g)].map((m) => m[0]);
  const doubleQuoted = [...source.matchAll(/"([^"\\]|\\.)*"/g)].map((m) => m[0]);
  const templateLiterals = [...source.matchAll(/`([^`\\]|\\.)*`/g)].map((m) => m[0]);
  return [...singleQuoted, ...doubleQuoted, ...templateLiterals];
}

export function extractToolDescriptions(source: string): string[] {
  const toolCalls = [
    ...source.matchAll(/tool\s*\(\s*(?:["'`][^"'`]*["'`]\s*,\s*)(["'`])((?:[^\\]|\\.)*?)\1/gs),
  ];
  return toolCalls.map((m) => m[2]);
}

export function checkMinDescriptionLength(
  descriptions: string[],
  minLength: number
): { allPass: boolean; failures: string[] } {
  const failures = descriptions.filter((d) => d.length < minLength);
  return { allPass: failures.length === 0, failures };
}

export function hasYamlFrontmatter(content: string): boolean {
  return /^---\n[\s\S]*?\n---/.test(content);
}

export function extractYamlFrontmatter(content: string): Record<string, unknown> | null {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return null;
  const yaml = match[1];
  const result: Record<string, unknown> = {};
  for (const line of yaml.split("\n")) {
    const kv = line.match(/^(\w[\w-]*):\s*(.+)/);
    if (kv) {
      const value = kv[2].trim();
      if (value.startsWith("[")) {
        result[kv[1]] = value
          .slice(1, -1)
          .split(",")
          .map((s) => s.trim().replace(/^["']|["']$/g, ""));
      } else {
        result[kv[1]] = value.replace(/^["']|["']$/g, "");
      }
    }
  }
  return result;
}

export function buildSuite(exercise: string, results: CheckResult[]): CheckSuite {
  const passed = results.filter((r) => r.passed).length;
  return {
    exercise,
    results,
    passed,
    failed: results.length - passed,
    total: results.length,
  };
}

export function formatSuiteReport(suite: CheckSuite): string {
  const lines: string[] = [];
  lines.push(`\n${"=".repeat(60)}`);
  lines.push(`Exercise: ${suite.exercise}`);
  lines.push(`${"=".repeat(60)}`);

  for (const r of suite.results) {
    const icon = r.passed ? "PASS" : "FAIL";
    const domain = r.domain ? ` [${r.domain}]` : "";
    const task = r.taskStatement ? ` (${r.taskStatement})` : "";
    lines.push(`  [${icon}] ${r.name}${domain}${task}`);
    if (!r.passed) {
      lines.push(`         ${r.message}`);
    }
  }

  lines.push(`\nScore: ${suite.passed}/${suite.total} checks passed`);
  if (suite.failed === 0) {
    lines.push("Status: ALL CHECKS PASSED");
  } else {
    lines.push(`Status: ${suite.failed} check(s) need attention`);
  }
  return lines.join("\n");
}
