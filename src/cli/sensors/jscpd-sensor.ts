import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";

import { safeJsonParse } from "@lichens-innovation/ts-common";

import { toPosixPath } from "../../utils/file.utils.js";
import type { DuplicationThresholds, LoadedConfig } from "../config/config.types.js";
import type { Finding, Issue } from "../finding.types.js";
import { runProjectTool, toolFailure } from "./project-tool.utils.js";
import type { Sensor } from "./sensor.types.js";

interface CloneSide {
  name: string;
  start: number;
  end: number;
}

interface Clone {
  lines: number;
  tokens: number;
  firstFile: CloneSide;
  secondFile: CloneSide;
}

interface PackageManifestWithJscpd {
  jscpd?: unknown;
}

interface JscpdReport {
  duplicates?: Clone[];
}

const FALLBACK_ARGS = ["--min-lines", "5", "--min-tokens", "50", "--ignore", "**/node_modules/**,**/dist/**", "src"];
const DEFAULT_TSX_THRESHOLDS: Required<DuplicationThresholds> = { minLines: 15, minTokens: 150 };

const projectConfiguresJscpd = (cwd: string): boolean => {
  if (existsSync(join(cwd, ".jscpd.json"))) return true;
  const manifest = safeJsonParse<PackageManifestWithJscpd>(readFileSync(join(cwd, "package.json"), "utf8"));
  return Boolean(manifest?.jscpd);
};

const toIssue = (cwd: string, side: CloneSide): Issue => {
  const file = toPosixPath(relative(cwd, resolve(cwd, side.name)));
  return { key: file, details: { file, startLine: side.start, endLine: side.end, source: "jscpd:duplication" } };
};

const toFinding = (cwd: string, clone: Clone): Finding => ({
  smell: "duplicated-code",
  details: { lines: clone.lines, tokens: clone.tokens },
  issues: [toIssue(cwd, clone.firstFile), toIssue(cwd, clone.secondFile)],
});

const readReport = (outputDir: string): Clone[] | null => {
  const reportPath = join(outputDir, "jscpd-report.json");
  if (!existsSync(reportPath)) return null;
  return safeJsonParse<JscpdReport>(readFileSync(reportPath, "utf8"))?.duplicates ?? [];
};

const isTsx = (side: CloneSide): boolean => side.name.endsWith(".tsx");

const isTsxOnly = (clone: Clone): boolean => isTsx(clone.firstFile) && isTsx(clone.secondFile);

const tsxArgs = (config: LoadedConfig): string[] => {
  const { minLines, minTokens } = { ...DEFAULT_TSX_THRESHOLDS, ...config.sensors.jscpd?.tsx };
  return ["--format", "tsx", "--min-lines", String(minLines), "--min-tokens", String(minTokens)];
};

const runJscpd = (cwd: string, extraArgs: string[]): Clone[] => {
  const outputDir = mkdtempSync(join(tmpdir(), "coding-guide-jscpd-"));
  try {
    const configArgs = projectConfiguresJscpd(cwd) ? [] : FALLBACK_ARGS;
    const args = ["--reporters", "json", "--output", outputDir, "--silent", "--absolute", ...configArgs, ...extraArgs];
    const run = runProjectTool(cwd, "jscpd", args);
    const clones = readReport(outputDir);
    if (clones) return clones;
    if (run.status !== 0) throw toolFailure("jscpd", run);
    return [];
  } finally {
    rmSync(outputDir, { recursive: true, force: true });
  }
};

export const jscpdSensor: Sensor = {
  name: "jscpd",
  projectWide: true,
  run: async ({ config }) => {
    const baseClones = runJscpd(config.cwd, []).filter((clone) => !isTsxOnly(clone));
    const tsxClones = runJscpd(config.cwd, tsxArgs(config));
    const cwd = realpathSync(config.cwd);
    return [...baseClones, ...tsxClones].map((clone) => toFinding(cwd, clone));
  },
};
