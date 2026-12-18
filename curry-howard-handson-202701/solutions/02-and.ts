/**
 * 02. かつ（∧）の解答例
 *
 * 「A かつ B」の証明 ＝ 「A の証明」と「B の証明」の組 [a, b]。
 * かつの導入は組を作ること、かつの除去は組から取り出すこと。
 */
import type { And } from "../logic";

/** 2-1. A ∧ B → A */
export const andLeft = <A, B>(p: And<A, B>): A => p[0];

/** 2-2. A → (B → A ∧ B) */
export const andIntro =
  <A, B>(a: A): ((b: B) => And<A, B>) =>
  (b) => [a, b];

/** 2-3. A ∧ B → B ∧ A */
export const andComm = <A, B>([a, b]: And<A, B>): And<B, A> => [b, a];

/** 2-4. (A ∧ B → C) → (A → (B → C)) */
export const curry =
  <A, B, C>(f: (p: And<A, B>) => C): ((a: A) => (b: B) => C) =>
  (a) =>
  (b) =>
    f([a, b]);

/** 2-5. (A → (B → C)) → (A ∧ B → C) */
export const uncurry =
  <A, B, C>(f: (a: A) => (b: B) => C): ((p: And<A, B>) => C) =>
  ([a, b]) =>
    f(a)(b);

/** 2-6. (A ∧ B) ∧ C → A ∧ (B ∧ C) */
export const andAssoc = <A, B, C>([[a, b], c]: And<And<A, B>, C>): And<A, And<B, C>> => [a, [b, c]];

/** 2-7. (A → B ∧ C) → (A → B) ∧ (A → C) */
export const impAnd = <A, B, C>(f: (a: A) => And<B, C>): And<(a: A) => B, (a: A) => C> => [
  (a) => f(a)[0],
  (a) => f(a)[1],
];
