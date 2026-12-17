/**
 * 02. かつ（∧）
 *
 * 「A かつ B」の証明は、「A の証明」と「B の証明」の組 [a, b]。
 *   - かつを示す（導入）: 組を作る          [a, b]
 *   - かつを使う（除去）: 組から取り出す    p[0]、p[1]、または引数で ([a, b]) => ...
 *
 * 前の定理（01 の identity など）は、import して補題として使ってよい。
 */
import { sorry, type And } from "../logic";

/** 2-1. A ∧ B → A */
export const andLeft = <A, B>(p: And<A, B>): A => sorry();

/** 2-2. A → (B → A ∧ B) */
export const andIntro = <A, B>(a: A): ((b: B) => And<A, B>) => sorry();

/** 2-3. A ∧ B → B ∧ A */
export const andComm = <A, B>(p: And<A, B>): And<B, A> => sorry();

/** 2-4. (A ∧ B → C) → (A → (B → C)) */
export const curry = <A, B, C>(f: (p: And<A, B>) => C): ((a: A) => (b: B) => C) => sorry();

/** 2-5. (A → (B → C)) → (A ∧ B → C) */
export const uncurry = <A, B, C>(f: (a: A) => (b: B) => C): ((p: And<A, B>) => C) => sorry();

/** 2-6.［発展］(A ∧ B) ∧ C → A ∧ (B ∧ C) */
export const andAssoc = <A, B, C>(p: And<And<A, B>, C>): And<A, And<B, C>> => sorry();

/** 2-7.［発展］(A → B ∧ C) → (A → B) ∧ (A → C) */
export const impAnd = <A, B, C>(f: (a: A) => And<B, C>): And<(a: A) => B, (a: A) => C> => sorry();
