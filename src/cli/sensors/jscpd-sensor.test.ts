import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { collectFindings } from "../commands/collect-findings.js";
import { createTempProject, type TempProject } from "../test-utils/temp-project.js";

const JSCPD_ONLY_SENSORS = { eslint: { disabled: true }, knip: { disabled: true }, comment: { disabled: true } };

const DUPLICATED_BLOCK = [
  "export const describePoint = (x: number, y: number, z: number): string => {",
  "  const total = x + y + z;",
  "  const average = total / 3;",
  "  const spread = Math.max(x, y, z) - Math.min(x, y, z);",
  "  const label = `${total}|${average}|${spread}`;",
  "  return label.toUpperCase().trim().padStart(12, '-');",
  "};",
].join("\n");

describe("jscpd-sensor", () => {
  describe("jscpdSensor", () => {
    let project: TempProject;

    beforeEach(() => {
      project = createTempProject();
      project.write("package.json", "{}");
      project.write(".jscpd.json", JSON.stringify({ path: ["src"], minLines: 5, minTokens: 50 }));
      project.write("src/feature/first.ts", DUPLICATED_BLOCK);
      project.write("src/feature/second.ts", DUPLICATED_BLOCK.replace("describePoint", "describeOther"));
    });

    afterEach(() => project.cleanup());

    it("keys issues by project-relative path when jscpd scans a sub-directory", async () => {
      // act
      const { findings } = await collectFindings({
        config: project.config({ sensors: JSCPD_ONLY_SENSORS }),
        mode: { kind: "all" },
      });

      // assert
      expect(findings.flatMap((finding) => finding.issues.map((issue) => issue.key)).toSorted()).toEqual([
        "src/feature/first.ts",
        "src/feature/second.ts",
      ]);
    });

    it("keeps duplicates touching staged files", async () => {
      // arrange
      project.git("add", "src/feature/first.ts");

      // act
      const { findings } = await collectFindings({
        config: project.config({ sensors: JSCPD_ONLY_SENSORS }),
        mode: { kind: "staged" },
      });

      // assert
      expect(findings.flatMap((finding) => finding.issues.map((issue) => issue.key))).toEqual(["src/feature/first.ts"]);
    });

    describe("component files (.tsx)", () => {
      const reportedKeys = async (sensors: object): Promise<string[]> => {
        const { findings } = await collectFindings({ config: project.config({ sensors }), mode: { kind: "all" } });
        return findings.flatMap((finding) => finding.issues.map((issue) => issue.key)).toSorted();
      };

      beforeEach(() => {
        project.write("src/components/first.tsx", DUPLICATED_BLOCK);
        project.write("src/components/second.tsx", DUPLICATED_BLOCK.replace("describePoint", "describeOther"));
      });

      it("applies the higher default thresholds to .tsx duplicates only", async () => {
        // act
        const keys = await reportedKeys(JSCPD_ONLY_SENSORS);

        // assert
        expect(keys).toEqual(["src/feature/first.ts", "src/feature/second.ts"]);
      });

      it("reports .tsx duplicates above the configured tsx thresholds", async () => {
        // act
        const keys = await reportedKeys({ ...JSCPD_ONLY_SENSORS, jscpd: { tsx: { minLines: 5, minTokens: 50 } } });

        // assert
        expect(keys).toEqual([
          "src/components/first.tsx",
          "src/components/second.tsx",
          "src/feature/first.ts",
          "src/feature/second.ts",
        ]);
      });
    });
  });
});
