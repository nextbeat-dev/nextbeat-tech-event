---
marp: true
theme: curry-howard
paginate: true
math: katex
lang: ja
title: TypeScriptでカリー＝ハワード同型対応を学ぼう
---

<!-- _class: cover -->
<!-- _paginate: false -->

<div class="cover-pair">
<div class="l">
<div class="name">命題</div>

$A \land B \to B \land A$

</div>
<div class="p">
<div class="name">型</div>
<code>(p: And&lt;A, B&gt;)
  =&gt; And&lt;B, A&gt;</code>
</div>
</div>

<div class="cover-title">

# TypeScriptで<br>カリー＝ハワード同型対応を学ぼう

2027年1月21日（木）　株式会社ネクストビート 大阪オフィス

</div>

---

## 本日の流れ

<div class="time">
<div style="--m:10"><span>19:00</span><b>自己紹介</b></div>
<div style="--m:10"><span>19:10</span><b>イントロ：Scala 3で「証明」してみる</b></div>
<div class="logic" style="--m:15"><span>19:20</span><b>同期チェックと講義：命題論理とカリー＝ハワード対応</b></div>
<div class="hands" style="--m:10"><span>19:35</span><b>演習01　ならば</b></div>
<div class="hands" style="--m:10"><span>19:45</span><b>演習02　かつ</b></div>
<div class="hands" style="--m:8"><span>19:55</span><b>演習03　または</b></div>
<div class="hands" style="--m:12"><span>20:03</span><b>演習04　矛盾と否定</b></div>
<div class="hands" style="--m:7"><span>20:15</span><b>演習05　証明できない命題と古典論理</b></div>
<div style="--m:8"><span>20:22</span><b>デモ：同じ定理をLean 4で証明する</b></div>
<div style="--m:20"><span>20:30</span><b>振り返りと懇親会</b></div>
</div>

---

## 今日は、型を命題、関数を証明として書く

<div class="cols">
<div>

### 証明したい命題

<div class="big">

$A \land B \to B \land A$

</div>

「AかつB」ならば「BかつA」

</div>
<div>

### 同じことを表す型

<div class="big"><code>(p: And&lt;A, B&gt;) =&gt; And&lt;B, A&gt;</code></div>

AとBの組を受け取り、BとAの組を返す関数

</div>
</div>

<pre style="margin-top: 40px">export const andComm =
  &lt;A, B&gt;(p: And&lt;A, B&gt;): And&lt;B, A&gt; =&gt; <span class="hole">sorry()</span>;</pre>

<p style="margin-top: 28px"><code>sorry()</code> を消して、型の合う式を書けたら証明完了。<br>正しいかどうかは、型検査と <code>pnpm test</code> が確かめる。</p>

---

## Scala 3で「証明」してみる

<pre>type And[A, B] = (A, B)
type Not[A]    = A =&gt; Nothing

def andComm[A, B]: And[A, B] =&gt; And[B, A] =
  (a, b) =&gt; (b, a)

def contraposition[A, B]: (A =&gt; B) =&gt; Not[B] =&gt; Not[A] =
  f =&gt; nb =&gt; a =&gt; nb(f(a))

def lem[A]: Either[A, Not[A]] = <span class="hole">???</span></pre>

<p style="margin-top: 24px">最後の <code>???</code> も型検査は通る。でも、これは証明ではない。</p>

---

## 全員の画面をそろえる

<pre class="term">$ cd nextbeat-tech-event/curry-howard-handson-202701
$ pnpm test

<span class="bad">× 1-1 identity: A → A
  sorry が残っている（まだ証明していない）</span>
  ⋮
  Tests  <span class="bad">31 failed</span> (31)</pre>

<p style="margin-top: 32px"><strong>31件すべてが赤なら準備完了。</strong>これから1つずつ緑にしていく。</p>

違う表示が出ている人は、手を挙げてください。

---

## 命題と論理記号

| 記号 | 読み方 | 意味 |
|---|---|---|
| $A \to B$ | AならばB | Aが成り立つなら、Bも成り立つ |
| $A \land B$ | AかつB | AとBの両方が成り立つ |
| $A \lor B$ | AまたはB | AとBの少なくとも一方が成り立つ |
| $\bot$ | 矛盾 | 決して成り立たない |
| $\lnot A$ | Aでない | Aを仮定すると矛盾する（$A \to \bot$ の略記） |

<div style="margin-top: 30px">

「ならば」が続くときは右からまとめる。$A \to B \to C$ は $A \to (B \to C)$ と読む。

</div>

---

## 推論規則：記号ごとに、示し方と使い方がある

<div class="rules">
<div></div>
<div class="sym">

$A \to B$

</div>
<div class="sym">

$A \land B$

</div>
<div class="sym">

$A \lor B$

</div>
<div class="sym">

$\bot$

</div>
<div class="sym">

$\lnot A$

</div>
<div class="side infer">示し方<br>（導入）</div>
<div class="infer">

$\dfrac{\begin{matrix}[A]\\ \vdots\\ B\end{matrix}}{A \to B}$

</div>
<div class="infer">

$\dfrac{A \quad B}{A \land B}$

</div>
<div class="infer">

$\dfrac{A}{A \lor B}\ \ \dfrac{B}{A \lor B}$

</div>
<div class="infer" style="justify-content:center">なし</div>
<div class="infer">

$\dfrac{\begin{matrix}[A]\\ \vdots\\ \bot\end{matrix}}{\lnot A}$

</div>
<div></div>
<div class="say">Aを仮定してBを導く</div>
<div class="say">両方を示す</div>
<div class="say">どちらか一方を示す</div>
<div class="say">矛盾は示せない</div>
<div class="say">Aを仮定して矛盾を導く</div>
<div class="side infer">使い方<br>（除去）</div>
<div class="infer">

$\dfrac{A \to B \quad A}{B}$

</div>
<div class="infer">

$\dfrac{A \land B}{A}\ \ \dfrac{A \land B}{B}$

</div>
<div class="infer">

$\dfrac{A \lor B\ \begin{matrix}[A]\\ \vdots\\ C\end{matrix}\ \begin{matrix}[B]\\ \vdots\\ C\end{matrix}}{C}$

</div>
<div class="infer">

$\dfrac{\bot}{A}$

</div>
<div class="infer">

$\dfrac{\lnot A \quad A}{\bot}$

</div>
<div></div>
<div class="say">Aを渡してBを得る</div>
<div class="say">片方を取り出す</div>
<div class="say">場合分けして、どちらでもCを導く</div>
<div class="say">何でも導ける</div>
<div class="say">Aとぶつけて矛盾を得る</div>
</div>

<p class="note" style="font-size: 19px; margin-top: 4px">横線の上が前提、下が結論。[A] は、途中で置いた仮定。</p>

---

<!-- _class: facing -->

## カリー＝ハワード同型対応

| 論理 | プログラム |
|---|---|
| 命題 | 型 |
| 証明 | その型の値 |
| $A \to B$ | `(a: A) => B`　関数 |
| $A \land B$ | `And<A, B>`　組 `[a, b]` |
| $A \lor B$ | `Or<A, B>`　`left(a)` か `right(b)` |
| $\bot$ | `never`　値が1つも無い型 |
| $\lnot A$ | `Not<A>`　`(a: A) => never` |

---

<!-- _class: facing -->

## 証明の1行が、プログラムの1行になる

| 証明 | プログラム |
|---|---|
| $A \land B$ を仮定する | `(p: And<A, B>) => {` |
| 仮定から $A$ を取り出す | `const a = p[0];` |
| 仮定から $B$ を取り出す | `const b = p[1];` |
| $B$ と $A$ から $B \land A$ を得る | `return [b, a];` |
| よって $A \land B \to B \land A$ | `}` |

<div class="cols small" style="margin-top: 36px; gap: 96px">
<div>AとBは、どんな命題でもよい。中身を知らないので、手持ちの証明を組み替えることしかできない。</div>
<div>証明は実行もできる。<br><code>andComm([1, "one"])</code> は <code>["one", 1]</code> を返す。</div>
</div>

---

## 反則：型検査は通るが、証明ではない

<pre>const lem1 = &lt;A&gt;(): Or&lt;A, Not&lt;A&gt;&gt; =&gt; <span class="hole">undefined as any</span>;
const lem2 = &lt;A&gt;(): Or&lt;A, Not&lt;A&gt;&gt; =&gt; { <span class="hole">throw new Error()</span>; };
const lem3 = &lt;A&gt;(): Or&lt;A, Not&lt;A&gt;&gt; =&gt; <span class="hole">lem3()</span>;</pre>

<p style="margin-top: 26px">どれも、値を作らずに型だけを合わせている。<br>これを認めると矛盾まで証明できて、論理が壊れる。</p>

<div class="cols" style="margin-top: 26px">
<div>

### 今日は使わないもの

`any`　`as`　`!`　`throw`　`declare`
ループ、再帰、`@ts-ignore`
組み込みの値、後の番号の定理

</div>
<div>

### 誰が見つけるか

証明チェッカー（`pnpm test`）が、型検査に加えて反則も調べる。

</div>
</div>

---

## 証明のコツ：型を見て、外側から埋める

<div style="margin-bottom: 22px">

例：1-4 compose $(A \to B) \to ((B \to C) \to (A \to C))$　最初の仮定は引数 `f` で受け取り済み

</div>

<div class="steps">
<div>最初は、全体が穴</div>
<div><span><span class="hole">sorry()</span></span></div>
<div>返り値が関数型なので、関数を書く</div>
<div><span>(g) =&gt; <span class="hole">sorry()</span></span></div>
<div>その返り値も関数型</div>
<div><span>(g) =&gt; (a) =&gt; <span class="hole">sorry()</span></span></div>
<div>欲しいのはC。Cを返すのはg</div>
<div><span>(g) =&gt; (a) =&gt; g(<span class="hole">sorry()</span>)</span></div>
</div>

<div class="cols" style="margin-top: 30px">
<div><strong>返り値の型</strong>を見て、作り方を決める。</div>
<div><strong>手持ちの引数の型</strong>を見て、使い方を決める。</div>
</div>

<p class="note" style="margin-top: 12px">変数にカーソルを合わせると型が見える。穴を残したままでも型検査は通る。</p>

---

<!-- _class: work -->

<div class="work-grid">
<div>

## 演習01　ならば

<p class="file">10分　<code>src/01-implication.ts</code></p>

### 示すには、関数を書く

`(a) => …`

### 使うには、関数を呼ぶ

`f(a)`

<p style="margin-top: 36px"><code>pnpm test:watch</code> を動かしておくと、保存するたびに確かめられる。</p>

</div>
<div>
<table>
<tr><td>1-1</td><td>identity</td><td>

$A \to A$

</td></tr>
<tr><td>1-2</td><td>constant</td><td>

$A \to (B \to A)$

</td></tr>
<tr><td>1-3</td><td>modusPonens</td><td>

$A \to ((A \to B) \to B)$

</td></tr>
<tr><td>1-4</td><td>compose</td><td>

$(A \to B) \to ((B \to C) \to (A \to C))$

</td></tr>
<tr><td>1-5</td><td>flip</td><td>

$(A \to (B \to C)) \to (B \to (A \to C))$

</td></tr>
<tr class="opt"><td>1-6</td><td>distribute</td><td>

$(A \to (B \to C)) \to$<br>$((A \to B) \to (A \to C))$

</td></tr>
</table>
</div>
</div>

---

<!-- _class: work -->

<div class="work-grid">
<div>

## 演習02　かつ

<p class="file">10分　<code>src/02-and.ts</code></p>

### 示すには、組を作る

`[a, b]`

### 使うには、取り出す

`p[0]`　`p[1]`
`([a, b]) => …`

<p style="margin-top: 36px">前の定理は、<code>import</code> して補題として使ってよい。</p>

</div>
<div>
<table>
<tr><td>2-1</td><td>andLeft</td><td>

$A \land B \to A$

</td></tr>
<tr><td>2-2</td><td>andIntro</td><td>

$A \to (B \to A \land B)$

</td></tr>
<tr><td>2-3</td><td>andComm</td><td>

$A \land B \to B \land A$

</td></tr>
<tr><td>2-4</td><td>curry</td><td>

$(A \land B \to C) \to (A \to (B \to C))$

</td></tr>
<tr><td>2-5</td><td>uncurry</td><td>

$(A \to (B \to C)) \to (A \land B \to C)$

</td></tr>
<tr class="opt"><td>2-6</td><td>andAssoc</td><td>

$(A \land B) \land C \to A \land (B \land C)$

</td></tr>
<tr class="opt"><td>2-7</td><td>impAnd</td><td>

$(A \to B \land C) \to$<br>$(A \to B) \land (A \to C)$

</td></tr>
</table>
</div>
</div>

---

<!-- _class: work roomy -->

<div class="work-grid">
<div>

## 演習03　または

<p class="file">8分　<code>src/03-or.ts</code></p>

### 示すには、片方を包む

`left(a)`　`right(b)`

### 使うには、場合分けする

<pre>p.tag === "left"
  ? … // p.value は A
  : … // p.value は B</pre>

<p style="margin-top: 30px">どちらの分岐でも、同じ型の結論を返す。</p>

</div>
<div>
<table>
<tr><td>3-1</td><td>orIntroLeft</td><td>

$A \to A \lor B$

</td></tr>
<tr><td>3-2</td><td>orElim</td><td>

$(A \to C) \to$<br>$((B \to C) \to (A \lor B \to C))$

</td></tr>
<tr><td>3-3</td><td>orComm</td><td>

$A \lor B \to B \lor A$

</td></tr>
<tr class="opt"><td>3-4</td><td>orImp</td><td>

$(A \lor B \to C) \to$<br>$(A \to C) \land (B \to C)$

</td></tr>
<tr class="opt"><td>3-5</td><td>distrib</td><td>

$A \land (B \lor C) \to$<br>$(A \land B) \lor (A \land C)$

</td></tr>
</table>
</div>
</div>

---

<!-- _class: work dense -->

<div class="work-grid">
<div>

## 演習04　矛盾と否定

<p class="file">12分　<code>src/04-negation.ts</code></p>

### 示すには、矛盾を返す関数を書く

`(a) => …`　返り値は `never`

### 使うには、Aを渡す

`na(a)`　これで `never` が手に入る

<p style="margin-top: 36px"><code>never</code> の値は、どんな型としても使える。矛盾からは何でも言える、に当たる（4-1）。</p>

</div>
<div>
<table>
<tr><td>4-1</td><td>exFalso</td><td>

$\bot \to A$

</td></tr>
<tr><td>4-2</td><td>explosion</td><td>

$A \to (\lnot A \to B)$

</td></tr>
<tr><td>4-3</td><td>nonContradiction</td><td>

$\lnot(A \land \lnot A)$

</td></tr>
<tr><td>4-4</td><td>contraposition</td><td>

$(A \to B) \to (\lnot B \to \lnot A)$

</td></tr>
<tr><td>4-5</td><td>doubleNegIntro</td><td>

$A \to \lnot\lnot A$

</td></tr>
<tr><td>4-6</td><td>deMorgan1</td><td>

$\lnot(A \lor B) \to \lnot A \land \lnot B$

</td></tr>
<tr><td>4-7</td><td>deMorgan2</td><td>

$\lnot A \land \lnot B \to \lnot(A \lor B)$

</td></tr>
<tr><td>4-8</td><td>deMorgan3</td><td>

$\lnot A \lor \lnot B \to \lnot(A \land B)$

</td></tr>
<tr class="opt"><td>4-9</td><td>tripleNeg</td><td>

$\lnot\lnot\lnot A \to \lnot A$

</td></tr>
<tr class="opt"><td>4-10</td><td>notNotLem</td><td>

$\lnot\lnot(A \lor \lnot A)$

</td></tr>
</table>
</div>
</div>

---

## 排中律「AまたはAでない」は書けるか

<pre>export const lem = &lt;A&gt;(): Or&lt;A, Not&lt;A&gt;&gt; =&gt; <span class="hole">sorry()</span>;</pre>

<p style="margin-top: 24px">引数が無いので、手持ちの値は何も無い。返せるのは <code>left</code> か <code>right</code> のどちらか。</p>

<div class="fork">
<div>

### `left( ? )`

Aの値が要る。
Aについて何も知らないので、作れない。

<p class="stop">行き止まり</p>

</div>
<div>

### `right((a) => ? )`

`never` の値が要る。
矛盾を作る手段が無いので、作れない。

<p class="stop">行き止まり</p>

</div>
</div>

<p style="margin-top: 26px">真理値表では正しいのに、今日の推論規則では証明できない。<br>排中律を規則に含めない論理を<strong>直観主義論理</strong>、含める論理を<strong>古典論理</strong>という。</p>

---

<!-- _class: work roomy -->

<div class="work-grid">
<div>

## 演習05　古典論理

<p class="file">7分　<code>src/05-classical.ts</code></p>

### 書けないものは、仮定する

排中律の証明を、引数 `lem` として受け取る。

### 使うには、場合分けする

`lem.tag === "left"`

<p style="margin-top: 36px">4-1の <code>exFalso</code> が役に立つ。<br><code>./04-negation</code> から <code>import</code> する。</p>

</div>
<div>
<table>
<tr><td>5-1</td><td>dneFromLem</td><td>

$(A \lor \lnot A) \to$<br>$(\lnot\lnot A \to A)$

</td></tr>
<tr class="opt"><td>5-2</td><td>deMorgan4FromLem</td><td>

$(A \lor \lnot A) \to$<br>$(\lnot(A \land B) \to \lnot A \lor \lnot B)$

</td></tr>
<tr class="opt"><td>5-3</td><td>peirceFromLem</td><td>

$(A \lor \lnot A) \to$<br>$(((A \to B) \to A) \to A)$

</td></tr>
</table>
</div>
</div>

---

## 排中律は、否定することもできない

<div style="margin-bottom: 24px">

「排中律は成り立たない」と仮定すると、矛盾する：$\lnot\lnot(A \lor \lnot A)$

</div>

<pre>const notNotLem = &lt;A&gt;(k: Not&lt;Or&lt;A, Not&lt;A&gt;&gt;&gt;): False =&gt;
  k(right((a: A) =&gt; k(left(a))));</pre>

<ol style="margin-top: 34px">
<li>まず相手 <code>k</code> に、<code>right</code> で「Aではない」と答える</li>
<li>相手が反論としてAの証明 <code>a</code> を渡してくる</li>
<li>受け取った <code>a</code> を使って、<code>left(a)</code> で「Aだ」と答え直す</li>
</ol>

<p style="margin-top: 26px">4-10（発展）の答えがこれ。</p>

---

## 同じ証明を、Lean 4で書く

<div class="cols" style="gap: 32px">
<div>

### TypeScript

<pre style="font-size: 22px; padding: 20px 22px">const andComm =
  &lt;A, B&gt;([a, b]: And&lt;A, B&gt;)
    : And&lt;B, A&gt; =&gt;
  [b, a];</pre>

</div>
<div>

### Lean 4

<pre style="font-size: 22px; padding: 20px 22px">theorem andComm (A B : Prop)
    : A ∧ B → B ∧ A :=
  fun ⟨a, b⟩ =&gt;
  ⟨b, a⟩</pre>

</div>
</div>

<div class="cols" style="gap: 32px; margin-top: 30px">
<div>

### 手順で書くこともできる

Leanでは、証明を組み立てる手順（タクティク）でも書ける。できあがるのは、上と同じ関数。

</div>
<div>
<pre style="font-size: 22px; padding: 20px 22px">theorem andComm' (A B : Prop)
    : A ∧ B → B ∧ A := by
  intro p
  obtain ⟨a, b⟩ := p
  exact ⟨b, a⟩</pre>
</div>
</div>

---

## 今日のTypeScriptと、Lean 4の違い

| | 今日のTypeScript | Lean 4 |
|---|---|---|
| 反則の禁止 | 外から証明チェッカーで検査 | 言語の規則で拒否 |
| 未完成の印 | `sorry()` | `sorry`。依存する定理を追跡できる |
| 排中律 | 引数で受け取った | `Classical.em`。公理に依存する |
| ∀と∃ | 書けない | 依存型で書ける |
| 証明の書き方 | 関数 | 関数、またはタクティク |

<p style="margin-top: 30px">Lean 4の基礎は帰納的構成法（CIC）。<br>今日の対応を、依存型と帰納型まで広げた型理論に当たる。</p>

---

<!-- _class: facing -->

## まとめ

| 論理 | プログラム |
|---|---|
| 命題 | 型 |
| 証明 | その型の値 |
| 導入規則 | 値の作り方 |
| 除去規則 | 値の使い方 |
| 証明が正しいこと | 型検査が通ること（反則なしで） |
| 証明できないものを仮定する | 引数として受け取る |

---

## もっと知りたい人へ

- Philip Wadler, "Propositions as Types", *Communications of the ACM* 58(12), 2015
- M. H. Sørensen, P. Urzyczyn, *Lectures on the Curry-Howard Isomorphism*, 2006
- Benjamin C. Pierce『型システム入門』オーム社, 2013
- *Theorem Proving in Lean 4*　lean-lang.org/theorem_proving_in_lean4

<p style="margin-top: 44px">今日の内容を詳しく書いた補足資料は <code>docs/supplement.md</code> にある。<br>解答例は <code>solutions/</code> にある。</p>
