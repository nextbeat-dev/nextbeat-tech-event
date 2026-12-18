/**
 * 05. 排中律を仮定すると（古典論理）の解答例
 *
 * 排中律 A ∨ ¬A は、TypeScript では（反則なしに）書けない。
 * そこで「排中律の証明 lem を引数として受け取る」ことで、仮定として使う。
 */
import { left, right, type And, type Not, type Or } from "../logic";
import { exFalso } from "./04-negation";

/** 5-1. (A ∨ ¬A) → (¬¬A → A)（二重否定の除去） */
export const dneFromLem =
  <A>(lem: Or<A, Not<A>>): ((nna: Not<Not<A>>) => A) =>
  (nna) =>
    lem.tag === "left" ? lem.value : exFalso(nna(lem.value));

/** 5-2. (A ∨ ¬A) → (¬(A ∧ B) → ¬A ∨ ¬B)（ド・モルガンの残りの 1 本） */
export const deMorgan4FromLem =
  <A, B>(lem: Or<A, Not<A>>): ((n: Not<And<A, B>>) => Or<Not<A>, Not<B>>) =>
  (n) =>
    lem.tag === "left" ? right((b: B) => n([lem.value, b])) : left(lem.value);

/** 5-3. (A ∨ ¬A) → (((A → B) → A) → A)（パースの法則） */
export const peirceFromLem =
  <A, B>(lem: Or<A, Not<A>>): ((f: (g: (a: A) => B) => A) => A) =>
  (f) =>
    lem.tag === "left" ? lem.value : f((a) => exFalso(lem.value(a)));
