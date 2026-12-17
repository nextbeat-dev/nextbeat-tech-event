//> using scala 3.7.4

// イントロ用: Scala 3 で「命題＝型、証明＝プログラム」を見せる
//
// 実行: scala-cli run intro/scala3/CurryHoward.scala
//
// TypeScript 版（logic/index.ts）との対応
//   A → B   : A => B                      (a: A) => B
//   A ∧ B   : (A, B)                      readonly [A, B]
//   A ∨ B   : Either[A, B]                Or<A, B>
//   ⊥       : Nothing                     never
//   ¬A      : A => Nothing                (a: A) => never

type And[A, B] = (A, B)
type Or[A, B]  = Either[A, B]
type False     = Nothing
type Not[A]    = A => False

// ---------------------------------------------------------------------------
// 1. 型が命題、値が証明
// ---------------------------------------------------------------------------

/** A → A */
def identity[A]: A => A =
  a => a

/** A ∧ B → B ∧ A */
def andComm[A, B]: And[A, B] => And[B, A] =
  (a, b) => (b, a)

/** A ∨ B → B ∨ A */
def orComm[A, B]: Or[A, B] => Or[B, A] = {
  case Left(a)  => Right(a)
  case Right(b) => Left(b)
}

/** (A → B) → (¬B → ¬A)（対偶） */
def contraposition[A, B]: (A => B) => Not[B] => Not[A] =
  f => nb => a => nb(f(a))

/** ¬¬(A ∨ ¬A)（排中律は否定できない） */
def notNotLem[A]: Not[Not[Or[A, Not[A]]]] =
  k => k(Right(a => k(Left(a))))

// ---------------------------------------------------------------------------
// 2. 型を書き換えると、証明は通らない
// ---------------------------------------------------------------------------

// 次の行のコメントを外すと、コンパイルエラーになる（A ∧ B → B ∧ A の向きを間違えた）
// def andCommWrong[A, B]: And[A, B] => And[B, A] = (a, b) => (a, b)

// ---------------------------------------------------------------------------
// 3. 反則: ??? はどんな型にもなれる（Lean の sorry と同じ役目）
// ---------------------------------------------------------------------------

/** 排中律 A ∨ ¬A。??? を使えば「型検査は」通るが、証明ではない */
def lem[A]: Or[A, Not[A]] = ???

/** 無限ループも、どんな型にもなれる */
def loop[A]: A = loop[A]

// ---------------------------------------------------------------------------
// 4. 証明はプログラムなので、動かせる
// ---------------------------------------------------------------------------

@main def run(): Unit =
  println(andComm((1, "one")))                // (one,1)
  println(orComm(Left(42)))                   // Right(42)
  println(identity("証明は値を素通しする"))
  try lem[Int]
  catch case e: NotImplementedError => println(s"lem を実行すると: $e")
