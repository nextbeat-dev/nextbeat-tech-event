/**
 * 証明のテスト。1 つの定理が 1 つのテストになる。
 *
 *   pnpm test                 src/ の証明を調べる（参加者が書くのはここ）
 *   pnpm test:solutions       solutions/ の解答例を調べる
 *
 * 赤の理由はメッセージに出る。最初は全部「sorry が残っている」で赤になる。
 */
import { describe, expect, it } from "vitest";
import { checkProofs } from "./checker";
import { EXERCISE_FILES } from "./statements";

const dir = process.env.PROOFS ?? "src";
const results = checkProofs(dir);

for (const file of EXERCISE_FILES) {
  describe(`${dir}/${file}.ts`, () => {
    for (const { statement, ok, problems } of results.filter((r) => r.statement.file === file)) {
      const mark = statement.level === "発展" ? "［発展］" : "";
      it(`${statement.id} ${statement.name}${mark}: ${statement.logic}`, () => {
        if (!ok) expect.fail(`\n${problems.join("\n")}`);
      });
    }
  });
}
