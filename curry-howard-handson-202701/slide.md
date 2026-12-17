---
marp: true
theme: gaia
paginate: true
math: katex
header: 'TypeScript でカリー＝ハワード同型対応を学ぼう'
footer: '株式会社ネクストビート'
---

<style>
section { font-size: 26px; }
table { font-size: 22px; }
pre { font-size: 22px; }
</style>

# TypeScript でカリー＝ハワード同型対応を学ぼう
### —「命題＝型、証明＝プログラム」を体感する —

**2027年1月21日（木）・株式会社ネクストビート大阪オフィス**

命題論理の定理を、TypeScript の関数として「証明」する

---

## 本日の流れ

| 時間 | 内容 |
|---|---|
| 19:00-19:10 | 自己紹介 |
| 19:10-19:20 | イントロ：Scala 3 で「証明」してみる |
| 19:20-19:35 | 同期チェック・講義（命題論理と対応表） |
| 19:35-20:22 | **演習**：01 ならば → 02 かつ → 03 または → 04 否定 → 05 古典論理 |
| 20:22-20:30 | デモ：同じ定理を Lean 4 で |
| 20:30-20:50 | 振り返り・懇親会 |

講義資料は `docs/lecture.md`。このスライドは当日の進行用。

---

## 今日やること

- 命題 $A \land B \to B \land A$ を、型 `(p: And<A, B>) => And<B, A>` として書く
- その型の関数を書けたら、証明できたことになる
- 正しいかどうかは、型検査と `pnpm test` が確かめる

```ts
export const andComm = <A, B>(p: And<A, B>): And<B, A> => sorry();
//                                                         ^^^^^^^ ここを埋める
```

---

## イントロ：Scala 3 で「証明」してみる

```scala
type And[A, B] = (A, B)
type Not[A]    = A => Nothing

def andComm[A, B]: And[A, B] => And[B, A] =
  (a, b) => (b, a)

def contraposition[A, B]: (A => B) => Not[B] => Not[A] =
  f => nb => a => nb(f(a))

def lem[A]: Either[A, Not[A]] = ???   // 型検査は通る。でも証明ではない
```

`scala-cli run intro/scala3/CurryHoward.scala`

---

## 同期チェック（5分）

```bash
cd nextbeat-tech-event/curry-howard-handson-202701
pnpm test
```

- **31 件すべて赤**で、メッセージが `sorry が残っている（まだ証明していない）` なら OK
- 違う表示の人は手を挙げてください

---

## 命題と論理記号

| 記号 | 読み方 | 意味 |
|---|---|---|
| $A \to B$ | A ならば B | A が成り立つなら B も成り立つ |
| $A \land B$ | A かつ B | 両方が成り立つ |
| $A \lor B$ | A または B | 少なくとも一方が成り立つ |
| $\bot$ | 矛盾 | 決して成り立たない |
| $\lnot A$ | A でない | $A \to \bot$ の略記 |

→ は右結合：$A \to B \to C$ は $A \to (B \to C)$

---

## 推論規則：示し方（導入）と使い方（除去）

| 記号 | 導入（示し方） | 除去（使い方） |
|---|---|---|
| $A \to B$ | A を仮定して B を導く | $A \to B$ と A から B |
| $A \land B$ | A と B から | A を取り出す、B を取り出す |
| $A \lor B$ | A から、または B から | A から C、B から C を導けるなら C（場合分け） |
| $\bot$ | なし | ⊥ からは何でも |
| $\lnot A$ | A を仮定して ⊥ を導く | $\lnot A$ と A から ⊥ |

---

## カリー＝ハワード対応

| 論理 | TypeScript の型 | 証明（値）の作り方 |
|---|---|---|
| $A \to B$ | `(a: A) => B` | 関数を書く |
| $A \land B$ | `And<A, B>` = `readonly [A, B]` | 組 `[a, b]` を作る |
| $A \lor B$ | `Or<A, B>` = `Left<A> \| Right<B>` | `left(a)` / `right(b)` |
| $\bot$ | `False` = `never` | 作れない |
| $\lnot A$ | `Not<A>` = `(a: A) => never` | `never` を返す関数を書く |

**命題 P の証明を持っている ＝ 型 P の値を持っている**

---

## 証明の各行が、プログラムの各行になる

```ts
const andComm = <A, B>(p: And<A, B>): And<B, A> => {
  const a = p[0]; // A ∧ B から A（∧ の除去）
  const b = p[1]; // A ∧ B から B（∧ の除去）
  return [b, a];  // B ∧ A（∧ の導入）
};                // 引数 p が仮定 A ∧ B（→ の導入）
```

- `<A, B>` は「どんな命題 A、B についても」
- A、B の中身を知らないので、手持ちを組み替えるしかない ＝ 推論規則の制約
- 証明は実行もできる：`andComm([1, "one"])` は `["one", 1]`

---

## 反則：何でも「証明」できてしまう書き方

```ts
const lem1 = <A>(): Or<A, Not<A>> => undefined as any;
const lem2 = <A>(): Or<A, Not<A>> => { throw new Error(); };
const lem3 = <A>(): Or<A, Not<A>> => lem3();
```

- どれも型検査は通る。でも値を作っていない
- これを認めると ⊥ まで証明できて、論理が壊れる
- 今日は **使わない**：`any`・`as`・`!`・`throw`・ループ・再帰・`@ts-ignore`・`declare`・組み込みの値・後の定理
- `pnpm test`（証明チェッカー）が、型検査に加えてこれを調べる

---

## 証明のコツ：型から組み立てる

1. **返り値の型**を見て作り方を決める：関数型なら `(x) => …`、`And` なら `[…, …]`、`Or` なら `left(…)` / `right(…)`
2. **手持ちの引数の型**を見て使い方を決める：関数なら呼ぶ、`And` なら取り出す、`Or` なら `tag` で場合分け
3. 途中は `sorry()` を穴として残してよい：`(g) => (a) => g(sorry())`
4. エディタで変数にカーソルを合わせて型を見る

---

## 演習 01：ならば（10分）

`src/01-implication.ts`

| 定理 | 命題 |
|---|---|
| 1-1 identity | $A \to A$ |
| 1-2 constant | $A \to (B \to A)$ |
| 1-3 modusPonens | $A \to ((A \to B) \to B)$ |
| 1-4 compose | $(A \to B) \to ((B \to C) \to (A \to C))$ |
| 1-5 flip | $(A \to (B \to C)) \to (B \to (A \to C))$ |
| 1-6［発展］distribute | $(A \to (B \to C)) \to ((A \to B) \to (A \to C))$ |

`pnpm test:watch` で保存するたびに確かめられる

---

## 演習 02：かつ（10分）

`src/02-and.ts`

- 作る：`[a, b]`　使う：`p[0]`、`p[1]`、`([a, b]) => …`
- `curry` / `uncurry`：$(A \land B) \to C$ と $A \to (B \to C)$ は同じ強さ
- 前の定理は import して補題として使ってよい

| 定理 | 命題 |
|---|---|
| 2-3 andComm | $A \land B \to B \land A$ |
| 2-4 curry | $(A \land B \to C) \to (A \to (B \to C))$ |
| 2-5 uncurry | $(A \to (B \to C)) \to (A \land B \to C)$ |

---

## 演習 03：または（8分）

`src/03-or.ts`

```ts
p.tag === "left"
  ? /* ここでは p.value は A */
  : /* ここでは p.value は B */
```

- 作る：`left(a)` / `right(b)`
- 使う：`tag` で場合分けし、**両方の分岐で同じ結論**を返す
- 3-2 `orElim` が ∨ の除去規則そのもの

---

## 演習 04：矛盾と否定（12分）

`src/04-negation.ts`

- `Not<A>` は `(a: A) => never`
- ¬A を示す：`(a) => …` と書いて、本体で `never` を返す
- `never` を作る手段は、手持ちの `Not` 型の関数を呼ぶことだけ
- 4-1 `exFalso`：`never` はどんな型にも代入できる ＝ ⊥ からは何でも言える

| 定理 | 命題 |
|---|---|
| 4-4 contraposition | $(A \to B) \to (\lnot B \to \lnot A)$ |
| 4-5 doubleNegIntro | $A \to \lnot\lnot A$ |
| 4-6〜4-8 deMorgan | $\lnot(A \lor B) \to \lnot A \land \lnot B$ ほか |

---

## 演習 05：排中律 $A \lor \lnot A$ は書けるか（7分）

```ts
export const lem = <A>(): Or<A, Not<A>> => sorry();
```

- 手持ちの値は何も無い
- `left` を選ぶと A の値が要る。A について何も知らないので作れない
- `right` を選ぶと `never` を返す関数が要る。`never` を作る手段が無い
- 真理値表では正しいのに、証明できない ＝ **直観主義論理**

排中律を**引数として受け取れば**使える：5-1 `dneFromLem`

---

## 排中律の否定は否定できる：$\lnot\lnot(A \lor \lnot A)$

```ts
const notNotLem = <A>(k: Not<Or<A, Not<A>>>): False =>
  k(right((a: A) => k(left(a))));
```

- まず「A ではない」と答えておく
- 相手が A の証明を渡してきたら、それを使って「A だ」と答え直す
- 4-10（発展）で書ける

---

## デモ：同じ定理を Lean 4 で

```lean
theorem andComm (A B : Prop) : A ∧ B → B ∧ A :=
  fun ⟨a, b⟩ => ⟨b, a⟩

theorem contraposition (A B : Prop) : (A → B) → ¬B → ¬A :=
  fun f nb a => nb (f a)

theorem andComm' (A B : Prop) : A ∧ B → B ∧ A := by
  intro p
  obtain ⟨a, b⟩ := p
  exact ⟨b, a⟩
```

`demo/lean4/CurryHoward.lean`

---

## TypeScript と Lean 4 の違い

| | TypeScript（今日） | Lean 4 |
|---|---|---|
| 反則の禁止 | 外から証明チェッカーで調べた | 言語の規則（停止しない再帰は拒否） |
| 未完成の印 | `sorry()` | `sorry`（`#print axioms` で追跡） |
| 排中律 | 引数で受け取った | `Classical.em`（公理に依存） |
| ∀・∃ | 書けない | 書ける（依存型） |
| 書き方 | 関数を直接書く | 関数か、タクティク（手順） |

Lean 4 の基礎は CIC（帰納的構成法）：今日の対応を、依存型と帰納型まで広げたもの

---

## まとめ

- 命題は型、証明はその型の値（プログラム）
- 推論規則の「導入」は値の作り方、「除去」は値の使い方
- 型検査が、証明の検査になる。ただし反則を禁止したときに限る
- 排中律は関数として書けない。書けないものは仮定（引数）として受け取る
- Lean 4 は、この対応を言語の規則として守り、依存型で ∀・∃ まで広げている

---

## 参考文献

- Philip Wadler, "Propositions as Types", CACM 58(12), 2015
- M. H. Sørensen, P. Urzyczyn, "Lectures on the Curry-Howard Isomorphism", 2006
- Benjamin C. Pierce『型システム入門』オーム社, 2013
- "Theorem Proving in Lean 4"（lean-lang.org）

解答例は `solutions/`。`pnpm test:solutions` ですべて緑になる
