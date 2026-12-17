/**
 * 03. または（∨）の解答例
 *
 * 「A または B」の証明 ＝ left(a) か right(b) のどちらか。
 * またはの導入は left / right で包むこと、
 * またはの除去は tag で場合分けして、両方の場合に結論を示すこと。
 */
import { left, right, type And, type Or } from "../logic";

/** 3-1. A → A ∨ B */
export const orIntroLeft = <A, B>(a: A): Or<A, B> => left(a);

/** 3-2. (A → C) → ((B → C) → (A ∨ B → C))（場合分け） */
export const orElim =
  <A, B, C>(f: (a: A) => C): ((g: (b: B) => C) => (p: Or<A, B>) => C) =>
  (g) =>
  (p) => {
    switch (p.tag) {
      case "left":
        return f(p.value);
      case "right":
        return g(p.value);
    }
  };

/** 3-3. A ∨ B → B ∨ A */
export const orComm = <A, B>(p: Or<A, B>): Or<B, A> =>
  p.tag === "left" ? right(p.value) : left(p.value);

/** 3-4. (A ∨ B → C) → (A → C) ∧ (B → C) */
export const orImp = <A, B, C>(f: (p: Or<A, B>) => C): And<(a: A) => C, (b: B) => C> => [
  (a) => f(left(a)),
  (b) => f(right(b)),
];

/** 3-5. A ∧ (B ∨ C) → (A ∧ B) ∨ (A ∧ C) */
export const distrib = <A, B, C>([a, bc]: And<A, Or<B, C>>): Or<And<A, B>, And<A, C>> =>
  bc.tag === "left" ? left([a, bc.value]) : right([a, bc.value]);
