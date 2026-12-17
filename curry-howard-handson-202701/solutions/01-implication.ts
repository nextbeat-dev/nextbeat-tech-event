/**
 * 01. ならば（→）の解答例
 *
 * 「A ならば B」の証明 ＝ 「A の証明を受け取って B の証明を返す関数」。
 * ならばの導入（仮定 A を置いて B を示す）は関数を書くこと、
 * ならばの除去（A → B と A から B を得る）は関数を呼ぶこと。
 */

/** 1-1. A → A */
export const identity = <A>(a: A): A => a;

/** 1-2. A → (B → A) */
export const constant =
  <A, B>(a: A): ((b: B) => A) =>
  (_b) =>
    a;

/** 1-3. A → ((A → B) → B) */
export const modusPonens =
  <A, B>(a: A): ((f: (a: A) => B) => B) =>
  (f) =>
    f(a);

/** 1-4. (A → B) → ((B → C) → (A → C))（三段論法） */
export const compose =
  <A, B, C>(f: (a: A) => B): ((g: (b: B) => C) => (a: A) => C) =>
  (g) =>
  (a) =>
    g(f(a));

/** 1-5. (A → (B → C)) → (B → (A → C)) */
export const flip =
  <A, B, C>(f: (a: A) => (b: B) => C): ((b: B) => (a: A) => C) =>
  (b) =>
  (a) =>
    f(a)(b);

/** 1-6. (A → (B → C)) → ((A → B) → (A → C)) */
export const distribute =
  <A, B, C>(f: (a: A) => (b: B) => C): ((g: (a: A) => B) => (a: A) => C) =>
  (g) =>
  (a) =>
    f(a)(g(a));
