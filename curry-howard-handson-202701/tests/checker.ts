/**
 * 証明チェッカー（講師が用意したもの。参加者は読まなくてよい）
 *
 * TypeScript の型検査は「型が合っているか」しか見ない。any・as・throw・無限ループなどを使うと、
 * どんな型の値でも「作ったことにできる」ので、型検査が通っても証明にならない。
 * そこで、型検査に加えて、TypeScript の中から「論理として安全な部分」だけを使っているかを調べる。
 *
 * 1 つの定理について確かめること:
 *   1. ファイルに型エラーが無い
 *   2. 証明の型が、tests/statements.ts の命題（型）に代入できる（命題を書き換えていない）
 *   3. sorry が残っていない
 *   4. 反則を使っていない（下の FORBIDDEN_* と checkIdentifier を参照）
 *   5. 補題として使った前の定理も、すべて証明済み
 */
import path from "node:path";
import fs from "node:fs";
import ts from "typescript";
import { EXERCISE_FILES, STATEMENTS, type Statement } from "./statements";

export interface ProofResult {
  readonly statement: Statement;
  readonly ok: boolean;
  readonly problems: readonly string[];
}

const ROOT = path.resolve(import.meta.dirname, "..");
const LOGIC_FILE = path.join(ROOT, "logic", "index.ts");
const CHECK_FILE = path.join(ROOT, "tests", "__statement_check__.ts");

const COMPILER_OPTIONS: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ["lib.es2022.d.ts"],
  types: [],
  strict: true,
  noUncheckedIndexedAccess: true,
  skipLibCheck: true,
  noEmit: true,
};

/** 値の側で使ってはいけない構文と、その理由 */
const FORBIDDEN_SYNTAX: ReadonlyMap<ts.SyntaxKind, string> = new Map([
  [ts.SyntaxKind.AsExpression, "`as`（型アサーション）は使えない: 証明せずに「この型だ」と言い張ることになる"],
  [ts.SyntaxKind.TypeAssertionExpression, "`<T>x`（型アサーション）は使えない: 証明せずに「この型だ」と言い張ることになる"],
  [ts.SyntaxKind.NonNullExpression, "`!`（非 null アサーション）は使えない: 証明せずに「値がある」と言い張ることになる"],
  [ts.SyntaxKind.ThrowStatement, "`throw` は使えない: 例外を投げる式はどんな型にもなれてしまう"],
  [ts.SyntaxKind.WhileStatement, "ループは使えない: 終わらない計算はどんな型にもなれてしまう"],
  [ts.SyntaxKind.DoStatement, "ループは使えない: 終わらない計算はどんな型にもなれてしまう"],
  [ts.SyntaxKind.ForStatement, "ループは使えない: 終わらない計算はどんな型にもなれてしまう"],
  [ts.SyntaxKind.ForInStatement, "ループは使えない: 終わらない計算はどんな型にもなれてしまう"],
  [ts.SyntaxKind.ForOfStatement, "ループは使えない: 終わらない計算はどんな型にもなれてしまう"],
  [ts.SyntaxKind.ThisKeyword, "`this` は使えない"],
  [ts.SyntaxKind.ClassExpression, "クラスは使えない"],
  [ts.SyntaxKind.ClassDeclaration, "クラスは使えない"],
]);

/** 型の側で使ってはいけない構文と、その理由 */
const FORBIDDEN_TYPE_SYNTAX: ReadonlyMap<ts.SyntaxKind, string> = new Map([
  [ts.SyntaxKind.AnyKeyword, "`any` は使えない: どんな型とも行き来できる「何でもあり」の型"],
  [ts.SyntaxKind.UnknownKeyword, "`unknown` は使わない"],
  [ts.SyntaxKind.ObjectKeyword, "`object` は使わない"],
  [ts.SyntaxKind.IntersectionType, "交差型 `&` は使わない"],
  [ts.SyntaxKind.ConditionalType, "条件型は使わない"],
  [ts.SyntaxKind.MappedType, "Mapped Types は使わない"],
  [ts.SyntaxKind.TypeQuery, "`typeof` 型は使わない"],
  [ts.SyntaxKind.IndexedAccessType, "インデックスアクセス型は使わない"],
  [ts.SyntaxKind.TypeOperator, "`keyof` などの型演算子は使わない"],
  [ts.SyntaxKind.InferType, "`infer` は使わない"],
]);

/** ファイルの中に置いてはいけない宣言 */
const FORBIDDEN_DECLARATIONS: ReadonlyMap<ts.SyntaxKind, string> = new Map([
  [ts.SyntaxKind.TypeAliasDeclaration, "`type` 宣言は置かない（型は logic の And / Or / Not / False と関数型で書く）"],
  [ts.SyntaxKind.InterfaceDeclaration, "`interface` 宣言は置かない（型は logic の And / Or / Not / False と関数型で書く）"],
  [ts.SyntaxKind.ClassDeclaration, "クラスは使えない"],
  [ts.SyntaxKind.EnumDeclaration, "`enum` は使わない"],
  [ts.SyntaxKind.ModuleDeclaration, "`namespace` / `declare module` は使わない"],
]);

const TS_DIRECTIVE = /@ts-(ignore|expect-error|nocheck)/;

const exerciseFile = (dir: string, file: string): string => path.join(ROOT, dir, `${file}.ts`);

const lineOf = (node: ts.Node): number =>
  node.getSourceFile().getLineAndCharacterOfPosition(node.getStart()).line + 1;

const where = (node: ts.Node): string => `${path.relative(ROOT, node.getSourceFile().fileName)}:${lineOf(node)}`;

const flatten = (message: string | ts.DiagnosticMessageChain): string =>
  ts.flattenDiagnosticMessageText(message, "\n");

const hasExport = (node: ts.Node): boolean =>
  ts.canHaveModifiers(node) &&
  (ts.getModifiers(node) ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);

const hasDeclare = (node: ts.Node): boolean =>
  ts.canHaveModifiers(node) &&
  (ts.getModifiers(node) ?? []).some((m) => m.kind === ts.SyntaxKind.DeclareKeyword);

/** 文の範囲（証明 1 つ分）。nameNode はその証明自身の名前（再帰の判定に使う） */
interface ProofDecl {
  readonly node: ts.Node;
  readonly nameNode: ts.Identifier;
}

const findProofDecl = (sf: ts.SourceFile, name: string): ProofDecl | undefined => {
  for (const stmt of sf.statements) {
    if (ts.isVariableStatement(stmt) && hasExport(stmt)) {
      for (const decl of stmt.declarationList.declarations) {
        if (ts.isIdentifier(decl.name) && decl.name.text === name) {
          return { node: stmt, nameNode: decl.name };
        }
      }
    }
    if (ts.isFunctionDeclaration(stmt) && hasExport(stmt) && stmt.name?.text === name && stmt.body) {
      return { node: stmt, nameNode: stmt.name };
    }
  }
  return undefined;
};

const buildStatementCheckSource = (dir: string): string => {
  const imports = EXERCISE_FILES.map((file, i) => `import * as M${i} from "../${dir}/${file}";`);
  const checks = STATEMENTS.map((s) => {
    const m = EXERCISE_FILES.indexOf(s.file as (typeof EXERCISE_FILES)[number]);
    return `export const check_${s.name}: ${s.type} = M${m}.${s.name};`;
  });
  return [
    `import type { And, Or, Not, False } from "../logic";`,
    ...imports,
    ...checks,
    "",
  ].join("\n");
};

const createProgram = (dir: string): ts.Program => {
  const checkSource = buildStatementCheckSource(dir);
  const host = ts.createCompilerHost(COMPILER_OPTIONS, true);
  const isCheckFile = (fileName: string) => path.resolve(fileName) === CHECK_FILE;
  const originalGetSourceFile = host.getSourceFile.bind(host);
  const originalFileExists = host.fileExists.bind(host);
  const originalReadFile = host.readFile.bind(host);
  const patchedHost: ts.CompilerHost = {
    ...host,
    getSourceFile: (fileName, languageVersion, onError, shouldCreate) =>
      isCheckFile(fileName)
        ? ts.createSourceFile(fileName, checkSource, languageVersion, true)
        : originalGetSourceFile(fileName, languageVersion, onError, shouldCreate),
    fileExists: (fileName) => isCheckFile(fileName) || originalFileExists(fileName),
    readFile: (fileName) => (isCheckFile(fileName) ? checkSource : originalReadFile(fileName)),
  };
  const roots = [
    LOGIC_FILE,
    CHECK_FILE,
    ...EXERCISE_FILES.map((f) => exerciseFile(dir, f)).filter((f) => fs.existsSync(f)),
  ];
  return ts.createProgram(roots, COMPILER_OPTIONS, patchedHost);
};

/** 1 つの証明の中身を調べる */
const inspectProof = (
  checker: ts.TypeChecker,
  decl: ProofDecl,
  index: number,
  statementIndexOf: (d: ts.Declaration) => number | undefined,
  dir: string,
): { problems: string[]; dependencies: Set<number> } => {
  const problems: string[] = [];
  const dependencies = new Set<number>();
  const add = (node: ts.Node, message: string) => problems.push(`${where(node)}: ${message}`);
  const dirPath = path.join(ROOT, dir) + path.sep;
  const range = (n: ts.Node) => ({ start: n.getStart(), end: n.getEnd() });
  const contains = (outer: ts.Node, inner: ts.Node) =>
    outer.getSourceFile() === inner.getSourceFile() &&
    range(outer).start <= range(inner).start &&
    range(inner).end <= range(outer).end;

  const isPropertyName = (id: ts.Identifier): boolean => {
    const p = id.parent;
    return (
      (ts.isPropertyAccessExpression(p) && p.name === id) ||
      (ts.isPropertyAssignment(p) && p.name === id) ||
      (ts.isBindingElement(p) && p.propertyName === id) ||
      (ts.isQualifiedName(p) && p.right === id)
    );
  };

  const isDeclarationName = (id: ts.Identifier): boolean => {
    const p = id.parent;
    return (
      (ts.isParameter(p) ||
        ts.isVariableDeclaration(p) ||
        ts.isBindingElement(p) ||
        ts.isFunctionDeclaration(p) ||
        ts.isFunctionExpression(p) ||
        ts.isTypeParameterDeclaration(p)) &&
      p.name === id
    );
  };

  const checkIdentifier = (id: ts.Identifier) => {
    if (isPropertyName(id) || isDeclarationName(id) || id.text === "undefined") return;
    const raw = ts.isShorthandPropertyAssignment(id.parent)
      ? checker.getShorthandAssignmentValueSymbol(id.parent)
      : checker.getSymbolAtLocation(id);
    const symbol = raw && raw.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(raw) : raw;
    const target = symbol?.declarations?.[0];
    if (!target) {
      add(id, `\`${id.text}\` は使えない`);
      return;
    }
    const targetFile = path.resolve(target.getSourceFile().fileName);

    if (targetFile === LOGIC_FILE) {
      if (id.text === "sorry") add(id, "sorry が残っている（まだ証明していない）");
      else if (id.text === "SorryError") add(id, "`SorryError` は使えない");
      return;
    }

    if (contains(decl.node, target)) {
      // 自分の中で宣言した変数・引数。宣言より前や、自分自身の定義の中で使うと再帰になる
      const ownBody =
        (ts.isVariableDeclaration(target) && target.initializer) ||
        ((ts.isFunctionDeclaration(target) || ts.isFunctionExpression(target)) && target.body);
      if (ownBody && contains(ownBody, id)) {
        add(id, `再帰は使えない（\`${id.text}\` の定義の中で \`${id.text}\` を使っている）: 終わらない計算はどんな型にもなれてしまう`);
      } else if (target.getStart() > id.getStart()) {
        add(id, `\`${id.text}\` を宣言より前で使っている（相互再帰の禁止）`);
      }
      return;
    }

    if (targetFile.startsWith(dirPath)) {
      const depIndex = statementIndexOf(target);
      if (depIndex === undefined) {
        add(id, `\`${id.text}\` は定理の一覧（tests/statements.ts）に無いので、補題として使えない`);
      } else if (depIndex >= index) {
        add(id, `\`${id.text}\` は後の定理なので、ここでは使えない（循環を防ぐため）`);
      } else {
        dependencies.add(depIndex);
      }
      return;
    }

    add(
      id,
      `\`${id.text}\` は使えない（使えるのは、引数・自分で作った変数・logic の left / right・前の定理だけ）`,
    );
  };

  const visit = (node: ts.Node, inType: boolean) => {
    const typeContext = inType || ts.isTypeNode(node);
    if (typeContext) {
      const reason = FORBIDDEN_TYPE_SYNTAX.get(node.kind);
      if (reason) add(node, reason);
    } else {
      const reason = FORBIDDEN_SYNTAX.get(node.kind);
      if (reason) add(node, reason);
      if (ts.isIdentifier(node)) checkIdentifier(node);
      if (ts.isCallExpression(node) && checker.getTypeAtLocation(node).flags & ts.TypeFlags.Any) {
        add(node, "any 型の値が出てきた");
      }
    }
    if (ts.isTypeParameterDeclaration(node) && (node.constraint || node.default)) {
      add(node, "型パラメータに `extends` や既定値は付けない");
    }
    if (ts.isFunctionDeclaration(node) && !node.body) {
      add(node, "本体の無い関数宣言（オーバーロード）は使えない");
    }
    ts.forEachChild(node, (child) => visit(child, typeContext));
  };

  visit(decl.node, false);
  return { problems, dependencies };
};

/** ファイル全体の反則（@ts-ignore、declare、型宣言、許されない import） */
const inspectFile = (
  program: ts.Program,
  sf: ts.SourceFile,
  fileIndex: number,
  dir: string,
): string[] => {
  const problems: string[] = [];
  const checker = program.getTypeChecker();
  const add = (node: ts.Node, message: string) => problems.push(`${where(node)}: ${message}`);
  if (TS_DIRECTIVE.test(sf.text)) {
    problems.push(`${path.relative(ROOT, sf.fileName)}: @ts-ignore / @ts-expect-error / @ts-nocheck は使えない`);
  }
  const allowed = new Set([
    LOGIC_FILE,
    ...EXERCISE_FILES.slice(0, fileIndex).map((f) => exerciseFile(dir, f)),
  ]);
  const visit = (node: ts.Node) => {
    if (hasDeclare(node)) add(node, "`declare` は使えない: 証明せずに「ある」と宣言することになる");
    const reason = FORBIDDEN_DECLARATIONS.get(node.kind);
    if (reason) add(node, reason);
    if (ts.isImportDeclaration(node)) {
      const moduleSymbol = checker.getSymbolAtLocation(node.moduleSpecifier);
      const target = moduleSymbol?.declarations?.[0]?.getSourceFile().fileName;
      if (!target || !allowed.has(path.resolve(target))) {
        add(node, `import できるのは "../logic" と、前の番号の演習ファイルだけ`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return problems;
};

export const checkProofs = (dir: string): readonly ProofResult[] => {
  const program = createProgram(dir);
  const checker = program.getTypeChecker();

  const decls = STATEMENTS.map((s) => {
    const sf = program.getSourceFile(exerciseFile(dir, s.file));
    return sf ? findProofDecl(sf, s.name) : undefined;
  });
  const statementIndexOf = (target: ts.Declaration): number | undefined => {
    const i = decls.findIndex((d) => d !== undefined && d.nameNode.parent === target);
    return i < 0 ? undefined : i;
  };

  const fileProblems = new Map<string, string[]>(
    EXERCISE_FILES.map((file, i) => {
      const sf = program.getSourceFile(exerciseFile(dir, file));
      return [file, sf ? inspectFile(program, sf, i, dir) : [`${dir}/${file}.ts が見つからない`]];
    }),
  );

  // 型エラーを、それが起きた証明に割り当てる。どの証明にも入らないものはファイル全体の問題
  const typeErrors = new Map<number, string[]>();
  for (const file of EXERCISE_FILES) {
    const sf = program.getSourceFile(exerciseFile(dir, file));
    if (!sf) continue;
    const diagnostics = [...program.getSyntacticDiagnostics(sf), ...program.getSemanticDiagnostics(sf)];
    for (const d of diagnostics) {
      const line = d.start === undefined ? 0 : sf.getLineAndCharacterOfPosition(d.start).line + 1;
      const message = `${dir}/${file}.ts:${line}: 型エラー: ${flatten(d.messageText)}`;
      const owner = decls.findIndex(
        (decl, i) =>
          decl !== undefined &&
          STATEMENTS[i]?.file === file &&
          d.start !== undefined &&
          decl.node.getStart() <= d.start &&
          d.start < decl.node.getEnd(),
      );
      if (owner >= 0) typeErrors.set(owner, [...(typeErrors.get(owner) ?? []), message]);
      else fileProblems.set(file, [...(fileProblems.get(file) ?? []), message]);
    }
  }

  // 命題（型）との照合。仮想ファイルの i 行目が i 番目の定理
  const checkFile = program.getSourceFile(CHECK_FILE);
  const firstCheckLine = 1 + EXERCISE_FILES.length;
  const statementErrors = new Map<number, string[]>();
  for (const d of checkFile ? program.getSemanticDiagnostics(checkFile) : []) {
    if (d.start === undefined || !checkFile) continue;
    const i = checkFile.getLineAndCharacterOfPosition(d.start).line - firstCheckLine;
    const message = `命題と合わない（命題の型を書き換えていないか確かめる）: ${flatten(d.messageText)}`;
    statementErrors.set(i, [...(statementErrors.get(i) ?? []), message]);
  }

  const results: ProofResult[] = [];
  STATEMENTS.forEach((statement, index) => {
    const decl = decls[index];
    if (!decl) {
      results.push({
        statement,
        ok: false,
        problems: [`${dir}/${statement.file}.ts に \`export const ${statement.name}\` が見つからない`],
      });
      return;
    }
    const inspected = inspectProof(checker, decl, index, statementIndexOf, dir);
    const unprovedDeps = [...inspected.dependencies]
      .filter((i) => !results[i]?.ok)
      .map((i) => `補題として使った ${STATEMENTS[i]?.id} ${STATEMENTS[i]?.name} がまだ証明されていない`);
    const problems = [
      ...(fileProblems.get(statement.file) ?? []),
      ...(typeErrors.get(index) ?? []),
      ...(statementErrors.get(index) ?? []),
      ...inspected.problems,
      ...unprovedDeps,
    ];
    results.push({ statement, ok: problems.length === 0, problems });
  });
  return results;
};
