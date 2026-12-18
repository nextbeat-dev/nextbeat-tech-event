# TypeScript でカリー＝ハワード同型対応を学ぼう —「命題＝型、証明＝プログラム」を体感する

命題論理の定理を、TypeScript の関数として「証明」するハンズオン教材。
2027-01-21（木）19:00-21:00・株式会社ネクストビート大阪オフィス開催・定員 5 名。

TypeScript の機能を「論理として安全な部分」に絞って使い、型を命題、関数を証明として書く。書いた証明は、型検査と証明チェッカー（`pnpm test`）で確かめる。終盤では、同じ定理を Lean 4 で証明するデモを見る。

- [講義資料（PDF）](./slide.pdf)：当日はこの資料で進める
- [補足資料](./docs/supplement.md)：講義資料の説明を詳しく書いたもの。事前に読んでおくと、当日の演習に時間を使える

## セットアップ（前日までに必須）

```bash
git clone https://github.com/nextbeat-dev/nextbeat-tech-event.git
cd nextbeat-tech-event/curry-howard-handson-202701
pnpm install
pnpm test
```

`pnpm test` で 31 件すべてが赤になり、メッセージが `sorry が残っている（まだ証明していない）` であれば準備完了。

- Node.js 22 以上、pnpm 9 以上（`pnpm` が無ければ `corepack enable pnpm`）
- macOS / Linux / WSL2。Windows でも動く見込みはあるが、サポート外
- エディタは TypeScript の型を表示できるもの（VS Code など）。カーソルを合わせて型を見る操作を多用する
- エディタの AI 補完（GitHub Copilot など）は、当日はオフにしておくことを勧める。証明はどれも短いので、補完が答えを出してしまう

## 演習の流れ

`src/` の各ファイルにある `sorry()` を消して、型に合う式を書く。命題（型の部分）は書き換えない。

| ファイル | 内容 | 定理の数（基本 / 発展） |
|---|---|---|
| `src/01-implication.ts` | ならば（→） | 5 / 1 |
| `src/02-and.ts` | かつ（∧） | 5 / 2 |
| `src/03-or.ts` | または（∨） | 3 / 2 |
| `src/04-negation.ts` | 矛盾（⊥）と否定（¬） | 8 / 2 |
| `src/05-classical.ts` | 排中律を仮定すると（古典論理） | 1 / 2 |

`any`・`as`・`throw`・再帰などは使わない。使うと型検査は通っても、証明チェッカーが赤にする（理由は補足資料の 3 節）。

## コマンド

```bash
pnpm test              # src/ の証明を調べる。1 定理 = 1 テスト
pnpm test:watch        # 保存するたびに調べ直す
pnpm test:solutions    # 解答例（solutions/）を調べる。すべて緑になる
pnpm typecheck         # 型検査だけを行う（tsc）
```

1 つのファイルだけを見たいときは、`pnpm test -t 01-implication` のようにファイル名で絞り込む。

## 当日の流れ

| 時刻 | 所要 | 内容 |
|---|---|---|
| 18:40-19:00 | 20 分 | 受付 |
| 19:00-19:10 | 10 分 | 自己紹介（1 人 30 秒程度） |
| 19:10-19:20 | 10 分 | イントロ：Scala 3 で「証明」してみる（講師） |
| 19:20-19:25 | 5 分 | 同期チェック（全員の `pnpm test` が赤 31 件か確認） |
| 19:25-19:35 | 10 分 | 講義：命題論理とカリー＝ハワード対応 |
| 19:35-19:45 | 10 分 | 演習 01：ならば |
| 19:45-19:55 | 10 分 | 演習 02：かつ |
| 19:55-20:03 | 8 分 | 演習 03：または |
| 20:03-20:15 | 12 分 | 演習 04：矛盾と否定 |
| 20:15-20:22 | 7 分 | 演習 05：証明できない命題と古典論理 |
| 20:22-20:30 | 8 分 | デモ：同じ定理を Lean 4 で証明する（講師） |
| 20:30-20:50 | 20 分 | 振り返り・懇親会 |
| 20:50-21:00 | 10 分 | 片付け・撤収 |

各演習の時間内に基本の定理を終えることを目標にする。発展の定理は、早く終わった人向け。

## トラブルシューティング

| 症状 | 対処 |
|---|---|
| `pnpm: command not found` | `corepack enable pnpm` |
| `node -v` が `v22` 未満 | nodejs.org や `nvm`・`volta` などで 22 以上にする |
| `pnpm test` が `Cannot find module 'typescript'` などで止まる | `pnpm install` をやり直す |
| 赤のメッセージが `型エラー:` で始まる | 書いた式の型が合っていない。メッセージの行番号の箇所を、エディタで型を見ながら直す |
| 赤のメッセージが `命題と合わない` で始まる | 命題（型の部分）を書き換えている。`git diff src/` で確かめて戻す |
| 1 つの定理で詰まった | その定理は `sorry()` のまま次へ進む。後の定理は、前の定理が赤のままでも証明できる（補題として使う場合を除く） |

## ディレクトリ構成

| パス | 役割 |
|---|---|
| `logic/index.ts` | 論理記号の型（`And`・`Or`・`Not`・`False`）と `left`・`right`・`sorry`。完成品 |
| `src/` | 参加者が証明を書くファイル |
| `solutions/` | 解答例。当日まで開かないことを勧める |
| `tests/statements.ts` | 定理の一覧（命題の正本） |
| `tests/checker.ts` | 証明チェッカー（TypeScript Compiler API で型検査と反則の検出を行う） |
| `tests/proofs.test.ts` | 定理ごとのテスト |
| `slide.pdf` | 講義資料（当日のスライド） |
| `slide.md` | 講義資料の元の Markdown（Marp）。`./build-slide.sh` で `slide.pdf` を作る |
| `docs/supplement.md` | 補足資料 |
| `intro/scala3/CurryHoward.scala` | イントロのデモ（`scala-cli run intro/scala3/CurryHoward.scala`） |
| `demo/lean4/CurryHoward.lean` | 終盤のデモ（`cd demo/lean4 && lean CurryHoward.lean`） |
| `TEACHING.md` | 講師用の進行台本 |

イントロと終盤のデモは講師が画面で見せるもので、参加者が Scala や Lean を用意する必要はない。手元で動かしたい場合は、Scala は [Scala CLI](https://scala-cli.virtuslab.org/)、Lean 4 は [elan](https://github.com/leanprover/elan) で入れられる。
