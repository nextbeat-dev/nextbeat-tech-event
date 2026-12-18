/**
 * 証明する定理の一覧（命題の正本）。
 *
 * - logic: 論理式としての命題（テスト名に出る）
 * - type:  同じ命題を TypeScript の型で書いたもの。証明チェッカーは、
 *          参加者の証明がこの型に代入できるかを確かめる（命題の書き換えを防ぐ）
 * - level: 基本は全員の目標、発展は早く終わった人向け
 *
 * 並び順が「証明の順番」。後の証明は、前の定理を補題として使ってよい。
 */

export type Level = "基本" | "発展";

export interface Statement {
  readonly id: string;
  readonly file: string;
  readonly name: string;
  readonly logic: string;
  readonly type: string;
  readonly level: Level;
}

export const EXERCISE_FILES = [
  "01-implication",
  "02-and",
  "03-or",
  "04-negation",
  "05-classical",
] as const;

export const STATEMENTS: readonly Statement[] = [
  // 01: ならば（→）
  { id: "1-1", file: "01-implication", name: "identity", logic: "A → A", type: "<A>(a: A) => A", level: "基本" },
  { id: "1-2", file: "01-implication", name: "constant", logic: "A → (B → A)", type: "<A, B>(a: A) => (b: B) => A", level: "基本" },
  { id: "1-3", file: "01-implication", name: "modusPonens", logic: "A → ((A → B) → B)", type: "<A, B>(a: A) => (f: (a: A) => B) => B", level: "基本" },
  { id: "1-4", file: "01-implication", name: "compose", logic: "(A → B) → ((B → C) → (A → C))", type: "<A, B, C>(f: (a: A) => B) => (g: (b: B) => C) => (a: A) => C", level: "基本" },
  { id: "1-5", file: "01-implication", name: "flip", logic: "(A → (B → C)) → (B → (A → C))", type: "<A, B, C>(f: (a: A) => (b: B) => C) => (b: B) => (a: A) => C", level: "基本" },
  { id: "1-6", file: "01-implication", name: "distribute", logic: "(A → (B → C)) → ((A → B) → (A → C))", type: "<A, B, C>(f: (a: A) => (b: B) => C) => (g: (a: A) => B) => (a: A) => C", level: "発展" },

  // 02: かつ（∧）
  { id: "2-1", file: "02-and", name: "andLeft", logic: "A ∧ B → A", type: "<A, B>(p: And<A, B>) => A", level: "基本" },
  { id: "2-2", file: "02-and", name: "andIntro", logic: "A → (B → A ∧ B)", type: "<A, B>(a: A) => (b: B) => And<A, B>", level: "基本" },
  { id: "2-3", file: "02-and", name: "andComm", logic: "A ∧ B → B ∧ A", type: "<A, B>(p: And<A, B>) => And<B, A>", level: "基本" },
  { id: "2-4", file: "02-and", name: "curry", logic: "(A ∧ B → C) → (A → (B → C))", type: "<A, B, C>(f: (p: And<A, B>) => C) => (a: A) => (b: B) => C", level: "基本" },
  { id: "2-5", file: "02-and", name: "uncurry", logic: "(A → (B → C)) → (A ∧ B → C)", type: "<A, B, C>(f: (a: A) => (b: B) => C) => (p: And<A, B>) => C", level: "基本" },
  { id: "2-6", file: "02-and", name: "andAssoc", logic: "(A ∧ B) ∧ C → A ∧ (B ∧ C)", type: "<A, B, C>(p: And<And<A, B>, C>) => And<A, And<B, C>>", level: "発展" },
  { id: "2-7", file: "02-and", name: "impAnd", logic: "(A → B ∧ C) → (A → B) ∧ (A → C)", type: "<A, B, C>(f: (a: A) => And<B, C>) => And<(a: A) => B, (a: A) => C>", level: "発展" },

  // 03: または（∨）
  { id: "3-1", file: "03-or", name: "orIntroLeft", logic: "A → A ∨ B", type: "<A, B>(a: A) => Or<A, B>", level: "基本" },
  { id: "3-2", file: "03-or", name: "orElim", logic: "(A → C) → ((B → C) → (A ∨ B → C))", type: "<A, B, C>(f: (a: A) => C) => (g: (b: B) => C) => (p: Or<A, B>) => C", level: "基本" },
  { id: "3-3", file: "03-or", name: "orComm", logic: "A ∨ B → B ∨ A", type: "<A, B>(p: Or<A, B>) => Or<B, A>", level: "基本" },
  { id: "3-4", file: "03-or", name: "orImp", logic: "(A ∨ B → C) → (A → C) ∧ (B → C)", type: "<A, B, C>(f: (p: Or<A, B>) => C) => And<(a: A) => C, (b: B) => C>", level: "発展" },
  { id: "3-5", file: "03-or", name: "distrib", logic: "A ∧ (B ∨ C) → (A ∧ B) ∨ (A ∧ C)", type: "<A, B, C>(p: And<A, Or<B, C>>) => Or<And<A, B>, And<A, C>>", level: "発展" },

  // 04: 矛盾（⊥）と否定（¬）
  { id: "4-1", file: "04-negation", name: "exFalso", logic: "⊥ → A", type: "<A>(f: False) => A", level: "基本" },
  { id: "4-2", file: "04-negation", name: "explosion", logic: "A → (¬A → B)", type: "<A, B>(a: A) => (na: Not<A>) => B", level: "基本" },
  { id: "4-3", file: "04-negation", name: "nonContradiction", logic: "¬(A ∧ ¬A)", type: "<A>(p: And<A, Not<A>>) => False", level: "基本" },
  { id: "4-4", file: "04-negation", name: "contraposition", logic: "(A → B) → (¬B → ¬A)", type: "<A, B>(f: (a: A) => B) => (nb: Not<B>) => Not<A>", level: "基本" },
  { id: "4-5", file: "04-negation", name: "doubleNegIntro", logic: "A → ¬¬A", type: "<A>(a: A) => Not<Not<A>>", level: "基本" },
  { id: "4-6", file: "04-negation", name: "deMorgan1", logic: "¬(A ∨ B) → ¬A ∧ ¬B", type: "<A, B>(n: Not<Or<A, B>>) => And<Not<A>, Not<B>>", level: "基本" },
  { id: "4-7", file: "04-negation", name: "deMorgan2", logic: "¬A ∧ ¬B → ¬(A ∨ B)", type: "<A, B>(p: And<Not<A>, Not<B>>) => Not<Or<A, B>>", level: "基本" },
  { id: "4-8", file: "04-negation", name: "deMorgan3", logic: "¬A ∨ ¬B → ¬(A ∧ B)", type: "<A, B>(p: Or<Not<A>, Not<B>>) => Not<And<A, B>>", level: "基本" },
  { id: "4-9", file: "04-negation", name: "tripleNeg", logic: "¬¬¬A → ¬A", type: "<A>(nnna: Not<Not<Not<A>>>) => Not<A>", level: "発展" },
  { id: "4-10", file: "04-negation", name: "notNotLem", logic: "¬¬(A ∨ ¬A)", type: "<A>(k: Not<Or<A, Not<A>>>) => False", level: "発展" },

  // 05: 排中律を仮定すると（古典論理）
  { id: "5-1", file: "05-classical", name: "dneFromLem", logic: "(A ∨ ¬A) → (¬¬A → A)", type: "<A>(lem: Or<A, Not<A>>) => (nna: Not<Not<A>>) => A", level: "基本" },
  { id: "5-2", file: "05-classical", name: "deMorgan4FromLem", logic: "(A ∨ ¬A) → (¬(A ∧ B) → ¬A ∨ ¬B)", type: "<A, B>(lem: Or<A, Not<A>>) => (n: Not<And<A, B>>) => Or<Not<A>, Not<B>>", level: "発展" },
  { id: "5-3", file: "05-classical", name: "peirceFromLem", logic: "(A ∨ ¬A) → (((A → B) → A) → A)", type: "<A, B>(lem: Or<A, Not<A>>) => (f: (g: (a: A) => B) => A) => A", level: "発展" },
];
