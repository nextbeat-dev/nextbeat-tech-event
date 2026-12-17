/**
 * 04. 矛盾（⊥）と否定（¬）
 *
 * ⊥（False）は値が 1 つも無い型 never。¬A（Not<A>）は「A の証明を受け取ると ⊥ を返す関数」。
 *   - ¬A を示す: A を仮定して矛盾を導く関数を書く      (a) => （False を返す式）
 *   - ¬A を使う: A の証明を渡すと矛盾が手に入る        na(a)
 *   - 矛盾を使う: False の値は、どんな型の値としても使える（4-1 で確かめる）
 */
import { left, right, sorry, type And, type False, type Not, type Or } from "../logic";

/** 4-1. ⊥ → A（矛盾からは何でも言える） */
export const exFalso = <A>(f: False): A => sorry();

/** 4-2. A → (¬A → B) */
export const explosion = <A, B>(a: A): ((na: Not<A>) => B) => sorry();

/** 4-3. ¬(A ∧ ¬A)（矛盾律） */
export const nonContradiction = <A>(p: And<A, Not<A>>): False => sorry();

/** 4-4. (A → B) → (¬B → ¬A)（対偶） */
export const contraposition = <A, B>(f: (a: A) => B): ((nb: Not<B>) => Not<A>) => sorry();

/** 4-5. A → ¬¬A（二重否定の導入） */
export const doubleNegIntro = <A>(a: A): Not<Not<A>> => sorry();

/** 4-6. ¬(A ∨ B) → ¬A ∧ ¬B（ド・モルガン） */
export const deMorgan1 = <A, B>(n: Not<Or<A, B>>): And<Not<A>, Not<B>> => sorry();

/** 4-7. ¬A ∧ ¬B → ¬(A ∨ B)（ド・モルガン） */
export const deMorgan2 = <A, B>(p: And<Not<A>, Not<B>>): Not<Or<A, B>> => sorry();

/** 4-8. ¬A ∨ ¬B → ¬(A ∧ B)（ド・モルガン） */
export const deMorgan3 = <A, B>(p: Or<Not<A>, Not<B>>): Not<And<A, B>> => sorry();

/** 4-9.［発展］¬¬¬A → ¬A */
export const tripleNeg = <A>(nnna: Not<Not<Not<A>>>): Not<A> => sorry();

/** 4-10.［発展］¬¬(A ∨ ¬A)（排中律は否定できない） */
export const notNotLem = <A>(k: Not<Or<A, Not<A>>>): False => sorry();
