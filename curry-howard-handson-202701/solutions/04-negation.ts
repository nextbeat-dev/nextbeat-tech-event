/**
 * 04. 矛盾（⊥）と否定（¬）の解答例
 *
 * ⊥ は値の無い型 never。¬A は「A の証明を受け取ると ⊥ を返す関数」。
 * ¬A を示すには「A を仮定して矛盾を導く関数」を書く。
 */
import { left, right, type And, type False, type Not, type Or } from "../logic";

/** 4-1. ⊥ → A（矛盾からは何でも言える） */
export const exFalso = <A>(f: False): A => f;

/** 4-2. A → (¬A → B) */
export const explosion =
  <A, B>(a: A): ((na: Not<A>) => B) =>
  (na) =>
    exFalso(na(a));

/** 4-3. ¬(A ∧ ¬A) */
export const nonContradiction = <A>([a, na]: And<A, Not<A>>): False => na(a);

/** 4-4. (A → B) → (¬B → ¬A)（対偶） */
export const contraposition =
  <A, B>(f: (a: A) => B): ((nb: Not<B>) => Not<A>) =>
  (nb) =>
  (a) =>
    nb(f(a));

/** 4-5. A → ¬¬A */
export const doubleNegIntro =
  <A>(a: A): Not<Not<A>> =>
  (na) =>
    na(a);

/** 4-6. ¬(A ∨ B) → ¬A ∧ ¬B（ド・モルガン） */
export const deMorgan1 = <A, B>(n: Not<Or<A, B>>): And<Not<A>, Not<B>> => [
  (a) => n(left(a)),
  (b) => n(right(b)),
];

/** 4-7. ¬A ∧ ¬B → ¬(A ∨ B)（ド・モルガン） */
export const deMorgan2 =
  <A, B>([na, nb]: And<Not<A>, Not<B>>): Not<Or<A, B>> =>
  (p) =>
    p.tag === "left" ? na(p.value) : nb(p.value);

/** 4-8. ¬A ∨ ¬B → ¬(A ∧ B)（ド・モルガン） */
export const deMorgan3 =
  <A, B>(p: Or<Not<A>, Not<B>>): Not<And<A, B>> =>
  ([a, b]) =>
    p.tag === "left" ? p.value(a) : p.value(b);

/** 4-9. ¬¬¬A → ¬A */
export const tripleNeg =
  <A>(nnna: Not<Not<Not<A>>>): Not<A> =>
  (a) =>
    nnna(doubleNegIntro(a));

/** 4-10. ¬¬(A ∨ ¬A)（排中律は否定できない） */
export const notNotLem = <A>(k: Not<Or<A, Not<A>>>): False => k(right((a: A) => k(left(a))));
