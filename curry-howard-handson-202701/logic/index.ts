/**
 * 論理記号を TypeScript の型として定義する（このファイルは完成品。書き換えない）
 *
 * | 論理         | 読み方       | TypeScript の型             |
 * |--------------|--------------|-----------------------------|
 * | A → B        | A ならば B   | (a: A) => B                 |
 * | A ∧ B        | A かつ B     | And<A, B> = readonly [A, B] |
 * | A ∨ B        | A または B   | Or<A, B> = Left<A> | Right<B> |
 * | ⊥            | 矛盾（偽）   | False = never               |
 * | ¬A           | A でない     | Not<A> = (a: A) => False    |
 *
 * 「A ならば B」は関数型をそのまま使うので、ここでは定義しない。
 */

/** ⊥（矛盾）。値が 1 つも無い型。「⊥ の証明」は作れない。 */
export type False = never;

/** A ∧ B。「A の証明」と「B の証明」の組。 */
export type And<A, B> = readonly [A, B];

/** A ∨ B の左側。「A の証明」に、左側であるという印を付けたもの。 */
export type Left<A> = { readonly tag: "left"; readonly value: A };

/** A ∨ B の右側。「B の証明」に、右側であるという印を付けたもの。 */
export type Right<B> = { readonly tag: "right"; readonly value: B };

/** A ∨ B。「A の証明」か「B の証明」のどちらか一方と、どちらであるかの印。 */
export type Or<A, B> = Left<A> | Right<B>;

/** ¬A。「A の証明を受け取ると矛盾を返す関数」。 */
export type Not<A> = (a: A) => False;

/** A ∨ B を、A の証明から作る（∨ の導入・左）。 */
export const left = <A>(value: A): Left<A> => ({ tag: "left", value });

/** A ∨ B を、B の証明から作る（∨ の導入・右）。 */
export const right = <B>(value: B): Right<B> => ({ tag: "right", value });

/** sorry が呼ばれたことを表す例外。 */
export class SorryError extends Error {
  constructor() {
    super("sorry: まだ証明していない");
    this.name = "SorryError";
  }
}

/**
 * 「まだ証明していない」印。どんな型の穴にも置けるので、型検査は通ってしまう。
 * テスト（証明チェッカー）は、sorry が残っている証明を「未完成」として赤にする。
 * Lean 4 でも、未完成の証明には同じ名前の sorry を書く。
 */
export const sorry = (): never => {
  throw new SorryError();
};
