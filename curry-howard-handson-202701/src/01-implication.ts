/**
 * 01. ならば（→）
 *
 * 「A ならば B」の証明は、「A の証明を受け取って B の証明を返す関数」。
 *   - ならばを示す（導入）: 関数を書く      (a) => ...
 *   - ならばを使う（除去）: 関数を呼ぶ      f(a)
 *
 * 各定理の sorry() を消して、型に合う式を書く。命題（型の部分）は書き換えない。
 * 書き終えたら pnpm test。
 */
import { sorry } from "../logic";

/** 1-1. A → A */
export const identity = <A>(a: A): A => sorry();

/** 1-2. A → (B → A) */
export const constant = <A, B>(a: A): ((b: B) => A) => sorry();

/** 1-3. A → ((A → B) → B) */
export const modusPonens = <A, B>(a: A): ((f: (a: A) => B) => B) => sorry();

/** 1-4. (A → B) → ((B → C) → (A → C))（三段論法） */
export const compose = <A, B, C>(f: (a: A) => B): ((g: (b: B) => C) => (a: A) => C) => sorry();

/** 1-5. (A → (B → C)) → (B → (A → C))（仮定の順番は入れ替えられる） */
export const flip = <A, B, C>(f: (a: A) => (b: B) => C): ((b: B) => (a: A) => C) => sorry();

/** 1-6.［発展］(A → (B → C)) → ((A → B) → (A → C)) */
export const distribute = <A, B, C>(f: (a: A) => (b: B) => C): ((g: (a: A) => B) => (a: A) => C) =>
  sorry();
