/**
 * 05. 排中律を仮定すると（古典論理）
 *
 * 排中律 A ∨ ¬A（「A か、A でないか、どちらか」）は、反則なしには書けない。
 * まず下の「証明できない命題」を数分いじって、書けないことを確かめる。
 *
 * 書けないものは、引数として受け取れば仮定として使える。
 * 5-1 から 5-3 は、排中律の証明 lem を受け取って、古典論理の定理を示す。
 */
import { left, right, sorry, type And, type Not, type Or } from "../logic";

/** 5-1. (A ∨ ¬A) → (¬¬A → A)（二重否定の除去） */
export const dneFromLem = <A>(lem: Or<A, Not<A>>): ((nna: Not<Not<A>>) => A) => sorry();

/** 5-2.［発展］(A ∨ ¬A) → (¬(A ∧ B) → ¬A ∨ ¬B)（ド・モルガンの残りの 1 本） */
export const deMorgan4FromLem = <A, B>(lem: Or<A, Not<A>>): ((n: Not<And<A, B>>) => Or<Not<A>, Not<B>>) =>
  sorry();

/** 5-3.［発展］(A ∨ ¬A) → (((A → B) → A) → A)（パースの法則） */
export const peirceFromLem = <A, B>(lem: Or<A, Not<A>>): ((f: (g: (a: A) => B) => A) => A) => sorry();

// ---------------------------------------------------------------------------
// 証明できない命題（テストの対象外）
//
// 下の 4 つは、反則（any・as・throw・再帰など）を使わずには書けない。
// 何を返せばよいかを考えて、どこで行き詰まるかを確かめる。
// ---------------------------------------------------------------------------

/** 排中律: A ∨ ¬A */
export const lem = <A>(): Or<A, Not<A>> => sorry();

/** 二重否定の除去: ¬¬A → A */
export const doubleNegElim = <A>(nna: Not<Not<A>>): A => sorry();

/** パースの法則: ((A → B) → A) → A */
export const peirce = <A, B>(f: (g: (a: A) => B) => A): A => sorry();

/** ド・モルガンの残りの 1 本: ¬(A ∧ B) → ¬A ∨ ¬B */
export const deMorgan4 = <A, B>(n: Not<And<A, B>>): Or<Not<A>, Not<B>> => sorry();
