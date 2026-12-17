/**
 * 03. または（∨）
 *
 * 「A または B」の証明は、left(a)（A の証明）か right(b)（B の証明）のどちらか。
 *   - またはを示す（導入）: left(a) か right(b) で包む
 *   - またはを使う（除去）: p.tag で場合分けし、両方の場合に結論を示す
 *       p.tag === "left" ? （p.value は A の証明） : （p.value は B の証明）
 *     switch (p.tag) { case "left": ...; case "right": ... } でもよい
 */
import { left, right, sorry, type And, type Or } from "../logic";

/** 3-1. A → A ∨ B */
export const orIntroLeft = <A, B>(a: A): Or<A, B> => sorry();

/** 3-2. (A → C) → ((B → C) → (A ∨ B → C))（場合分け） */
export const orElim = <A, B, C>(f: (a: A) => C): ((g: (b: B) => C) => (p: Or<A, B>) => C) => sorry();

/** 3-3. A ∨ B → B ∨ A */
export const orComm = <A, B>(p: Or<A, B>): Or<B, A> => sorry();

/** 3-4.［発展］(A ∨ B → C) → (A → C) ∧ (B → C) */
export const orImp = <A, B, C>(f: (p: Or<A, B>) => C): And<(a: A) => C, (b: B) => C> => sorry();

/** 3-5.［発展］A ∧ (B ∨ C) → (A ∧ B) ∨ (A ∧ C) */
export const distrib = <A, B, C>(p: And<A, Or<B, C>>): Or<And<A, B>, And<A, C>> => sorry();
