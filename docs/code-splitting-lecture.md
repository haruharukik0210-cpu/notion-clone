# 講義：コード分割（`React.lazy` と `Suspense`）

| 章 | 内容 |
| --- | --- |
| 0 | 基礎のおさらい：`import` と「ビルド」 |
| 1 | 目的：なぜ分けるのか |
| 2 | 仕組みの正体：`import()`（動的 import） |
| 3 | `React.lazy`：部品を「あとで読み込む部品」にする |
| 4 | `Suspense`：読み込み中に何を出すか |
| 5 | 型 |
| 6 | 今あるコードを読む（`IconPicker.tsx` の例） |
| 7 | 練習問題 3 つ |
| 8 | よくあるまちがい |

---

## 0. 基礎のおさらい：`import` と「ビルド」

```tsx
import NoteDetail from "./pages/NoteDetail";
```

- ファイルのいちばん上に書く `import` を **静的 import** と呼ぶ。「このファイルを動かすには、最初から `NoteDetail` が必要」という宣言
- `npm run build` をすると、Vite が `main.tsx` から `import` をたどって、つながっているファイルを **1 つの JS ファイル（バンドル）** にまとめる
  - **バンドル**：たくさんのファイルを束ねた、1 つの大きなファイル

今のアプリでは、`App.tsx` が `NoteDetail` を静的 import し、`NoteDetail` がエディタ（BlockNote）や絵文字のパネルを import しています。たどっていくと全部つながるので、**全部が 1 つのファイル（1.7 MB）** に入っています。

> **たとえ（PHP）**：ページの先頭で `require` を書くと、そのページを表示するたびに必ず読み込まれる。使うかどうかに関係なく、全部読み込む。

## 1. 目的：なぜ分けるのか

| | 分けない（今） | 分ける |
| --- | --- | --- |
| ログイン画面を開いたとき | エディタも含めて全部ダウンロード（1.7 MB） | ログイン画面に必要な分だけ |
| ノートを開いたとき | もう読み込み済み | そのときに、エディタの分を追加でダウンロード |
| 最初の表示 | 遅い（LCP 4.5 秒） | 速くなる |

- **コード分割**：バンドルを複数のファイル（**チャンク**）に分けて、必要になったときに読み込むこと
- 代わりに、ノートを初めて開くときに、少し待ち時間が増える。その間に何を出すかを決めるのが `Suspense`（4 章）

> **たとえ（EC）**：商品一覧では小さなサムネイルだけを読み込み、商品ページを開いたときに初めて大きな画像やレビューを読み込む。画像の遅延読み込み（`loading="lazy"`）の、JS 版です。

## 2. 仕組みの正体：`import()`（動的 import）

0 章の `import` とは別に、**関数のように呼ぶ `import()`** があります。

```ts
// 呼ばれたときに初めてファイルを読み込む。結果は Promise で返ってくる
const module = await import("./pages/NoteDetail");
module.default; // ← export default された部品（NoteDetail）
```

| 項目 | 静的 import | 動的 import `import()` |
| --- | --- | --- |
| 書く場所 | ファイルの先頭だけ | どこでも（関数の中でも） |
| 読み込むタイミング | 最初に必ず | 呼んだとき |
| 返ってくるもの | そのまま使える | **Promise**（`then` / `await` で受け取る） |
| ビルドしたとき | 同じバンドルに入る | **別のファイル（チャンク）に分かれる** |

- Vite は `import()` を見つけると、その先を自動で別のファイルに分けます。**分割の正体はこれだけ**です
- 返ってくるのは「モジュール」（そのファイルが export したものの入れ物）。`export default` したものは `.default` に入っている

## 3. `React.lazy`：部品を「あとで読み込む部品」にする

`import()` は Promise を返すので、そのままでは JSX の `<NoteDetail />` として使えません。間をつなぐのが `lazy` です。

```tsx
import { lazy } from "react";

// 形：lazy(() => import("ファイルのパス"))
const Foo = lazy(() => import("./components/Foo"));

// 使う側は、ふつうの部品と同じ
<Foo />
```

**処理の流れ**

1. `lazy(...)` を書いた時点では、まだ何も読み込まない（関数を預けるだけ）
2. `<Foo />` が初めて画面に出ようとしたとき、預けた関数が呼ばれ、`import()` でファイルのダウンロードが始まる
3. 読み込み中、React は「まだ出せない」と判断し、いちばん近い `Suspense` の `fallback` を代わりに出す（4 章）
4. 読み込み終わったら、`.default` の部品で描画し直す
5. 2 回目からは読み込み済みなので、すぐ出る

**決まりごと**

| 決まり | 理由 |
| --- | --- |
| `lazy` は**部品の外**（ファイルの上のほう）に書く | 部品の中に書くと、描画のたびに新しい部品が作られて、state が毎回消える |
| 読み込むファイルは `export default` している必要がある | `lazy` は `.default` を部品として使う決まりだから |
| `() => import(...)` と**関数で包む** | `import(...)` をそのまま渡すと、その場で読み込みが始まってしまい、分ける意味がなくなる |

## 4. `Suspense`：読み込み中に何を出すか

```tsx
import { Suspense } from "react";

<Suspense fallback={<p>読み込み中…</p>}>
	<Foo />
</Suspense>
```

- `Suspense` の内側のどこかで `lazy` の部品が読み込み中なら、`fallback` に渡したものが代わりに表示される
- `fallback` には JSX を渡す（文字・部品・`null` など）
- 内側に `lazy` の部品がいくつあっても、外側の `Suspense` 1 つで受け止められる
- `Suspense` を置き忘れて `lazy` の部品を出すと、エラーになる

> **たとえ（Liquid）**：`{% if product %}…{% else %}読み込み中{% endif %}` の `else` の部分を、React が自動で出してくれる仕組み。`if` を自分で書かなくてよい。

**どこに置くか**：`Suspense` の位置で、「読み込み中に、画面のどこまでが `fallback` に置き換わるか」が決まります。

| 置く場所 | 読み込み中の見た目 |
| --- | --- |
| アプリ全体の外側 | 画面全体が `fallback` になる（サイドバーも消える） |
| 本文の部分（`Outlet` のまわりなど） | サイドバーは残って、本文だけ `fallback` になる |

## 5. 型

- `lazy` は、読み込む部品の props の型を**自動で引き継ぎます**。自分で型を書く必要はありません
- `NoteDetail` のように props がない部品なら、`<NoteDetail />` のまま使えます
- `fallback` の型は `ReactNode`（JSX・文字・`null` など、画面に出せるもの全部）

## 6. 今あるコードを読む（`IconPicker.tsx`）

実は、このアプリにはすでに動的 import が 1 か所あります。

```tsx
const loadJapaneseEmojis = () => import("emoji-picker-react/data/emojis-ja");
```

- 日本語の絵文字の名前のデータを、パネルを開いたときに初めて読み込んでいる
- ビルドの結果に `emojis-ja-○○.js` という**別のファイル**が出ていたのは、このためです
- これは「データ」の動的 import なので `lazy` はいりません。今回は「部品」を分けるので、`lazy` で包みます

## 7. 練習問題

**練習 1**：次のうち、ビルドで別のファイルに分かれるのはどれ？

```tsx
// A
import Home from "./pages/Home";
// B
const Home = lazy(() => import("./pages/Home"));
// C
const Home = lazy(import("./pages/Home"));
```

**練習 2**：次のコードの問題点は？

```tsx
export default function Page() {
	const Chart = lazy(() => import("./Chart"));
	return <Chart />;
}
```

（ヒント：問題は 2 つあります。3 章の決まりと、4 章を見てください）

**練習 3**：`Signup` ページを `lazy` にするとします。`App.tsx` で変える場所を、**2 か所**挙げてください（`Suspense` は、まだ考えなくてよいです）。

**本番の課題**：`App.tsx` で、`NoteDetail` を `lazy` で読み込むようにしてください。

- 読み込み中は、すでにある `LoadingState` を出す
- `Suspense` をどこに置くか（サイドバーを残すかどうか）も、自分で決める
- 終わったら `npm run build` をして、ファイルが分かれたか（`NoteDetail-○○.js` のようなファイルが出るか）を確かめる

## 8. よくあるまちがい

| まちがい | どうなる | 直し方 |
| --- | --- | --- |
| `lazy(import("./X"))`（関数で包まない） | 型エラー、またはすぐに読み込まれて分割されない | `lazy(() => import("./X"))` |
| 部品の中で `lazy` を書く | 描画のたびに読み込み直して、state が消える | ファイルの上のほう（部品の外）に書く |
| `Suspense` がない | 「suspended while rendering」というエラー | `lazy` の部品の外側に `Suspense` を置く |
| 上に `import X from` が残っている | 静的 import が残っているので、分割されない | 静的 import の行を消す |
| 読み込むファイルが名前付き export だけ | `lazy` が `.default` を見つけられずエラー | `export default` にする |
| `Suspense` をアプリ全体の外側に置く | ノートを開くたびにサイドバーまで消えて、ちらつく | 本文の部分だけを囲む |
