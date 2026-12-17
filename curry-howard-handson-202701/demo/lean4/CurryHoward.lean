/-
  終盤デモ: TypeScript で書いた証明を、Lean 4 で書き直す

  実行: lean demo/lean4/CurryHoward.lean
  （VS Code の Lean 4 拡張で開くと、カーソル位置の「残りのゴール」が見える）

  TypeScript 版との対応
    A → B   : A → B                       (a: A) => B
    A ∧ B   : A ∧ B   （⟨a, b⟩ で作る）   readonly [A, B]
    A ∨ B   : A ∨ B   （Or.inl / Or.inr） Or<A, B>（left / right）
    ⊥       : False                        never
    ¬A      : ¬A      （定義は A → False） Not<A> = (a: A) => never
    sorry   : sorry                        sorry()
-/

section Propositional

variable (A B C : Prop)

/-! ## 1. TypeScript の証明を、そのまま関数（項）として書く -/

-- 1-1. A → A
theorem identity : A → A :=
  fun a => a

-- 1-4. (A → B) → ((B → C) → (A → C))
theorem compose : (A → B) → (B → C) → (A → C) :=
  fun f g a => g (f a)

-- 2-3. A ∧ B → B ∧ A
theorem andComm : A ∧ B → B ∧ A :=
  fun ⟨a, b⟩ => ⟨b, a⟩

-- 3-3. A ∨ B → B ∨ A
theorem orComm : A ∨ B → B ∨ A :=
  fun p => match p with
    | Or.inl a => Or.inr a
    | Or.inr b => Or.inl b

-- 4-4. (A → B) → (¬B → ¬A)
theorem contraposition : (A → B) → ¬B → ¬A :=
  fun f nb a => nb (f a)

-- 4-10. ¬¬(A ∨ ¬A)
theorem notNotLem : ¬¬(A ∨ ¬A) :=
  fun k => k (Or.inr (fun a => k (Or.inl a)))

/-! ## 2. 同じ証明を、タクティク（証明の手順）で書く

  タクティクは「項を組み立てる手順」。intro は (a) => …、exact は式を返すこと、
  cases は tag での場合分けに当たる。 -/

theorem andComm' : A ∧ B → B ∧ A := by
  intro p
  obtain ⟨a, b⟩ := p
  exact ⟨b, a⟩

theorem orComm' : A ∨ B → B ∨ A := by
  intro p
  cases p with
  | inl a => exact Or.inr a
  | inr b => exact Or.inl b

-- タクティクで書いても、出来上がるのは関数（項）
#print andComm'

/-! ## 3. 排中律は「公理」として置かれている

  TypeScript では、排中律の証明 lem を引数として受け取った（05-classical.ts）。
  Lean では Classical.em が公理から導かれている。 -/

#check (Classical.em : ∀ (p : Prop), p ∨ ¬p)

-- 5-1 と同じ形: 排中律で場合分けして、二重否定を外す
theorem doubleNegElim : ¬¬A → A := fun nna =>
  match Classical.em A with
  | Or.inl a  => a
  | Or.inr na => absurd na nna

-- どの公理に頼っているかを表示できる
#print axioms notNotLem      -- 公理なし（TypeScript でも書けた）
#print axioms doubleNegElim  -- Classical.choice などに依存（TypeScript では書けなかった）

end Propositional

/-! ## 4. 反則は通らない

  - sorry: 通るが警告が出る。#print axioms に sorryAx として残る
  - 無限ループ: 停止性を示せない定義は、定理として認められない -/

theorem lem (A : Prop) : A ∨ ¬A := sorry
#print axioms lem  -- sorryAx が出る

-- 次のコメントを外すと、エラーになる（停止しない再帰で False を作ろうとしている）
-- theorem loop : False := loop

/-! ## 5. TypeScript では書けないこと: 値に依存する命題

  「すべての自然数 n について」のような命題は、型の中に値 n が現れる（依存型）。
  TypeScript の型は値に依存できないので、ここから先は Lean の出番。 -/

-- ∀ n, n + 0 = n
theorem add_zero' : ∀ n : Nat, n + 0 = n :=
  fun _ => rfl

-- 再帰で定義したプログラムについて、性質を証明する
def double : Nat → Nat
  | 0     => 0
  | n + 1 => double n + 2

theorem double_eq (n : Nat) : double n = 2 * n := by
  induction n with
  | zero => rfl
  | succ n ih => simp only [double, ih]; omega

-- ∃ x, P x の証明は「x の値」と「P x の証明」の組
theorem exists_double_eq_ten : ∃ n, double n = 10 :=
  ⟨5, rfl⟩

#eval double 21  -- 証明に使ったプログラムは、そのまま実行もできる
