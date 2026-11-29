# スマホ対応（9）：何をどう変えたか

AI がまとめて実装した。面接で説明できるように、**ロジックの部分**を中心に記録しておく。

## 1. 変わったこと（画面幅 767px 以下）

| 場所 | 前 | 後 |
| --- | --- | --- |
| サイドバー | 常に 240px を占めて、本文が縦書きのように潰れる | ふだんは隠し、左上の ☰ で左から引き出す |
| 引き出しの閉じ方 | — | うしろの暗い幕を押す / ノートを開く（URL が変わる） |
| ホーム | カードが幅 50% | 幅いっぱい |
| ノート詳細 | タイトル 48px・左の余白 54px | タイトル 30px・左右の余白 24px |
| ダイアログ | 画面の端にくっつく | 左右に 16px の余白 |
| タッチ端末 | 「…」「＋」・つまみがマウスを乗せないと出ない | 常に表示（`@media (hover: none)`） |
| `index.html` | `lang="en"`、タイトル `notion-clone-app` | `lang="ja"`、タイトル「Notion クローン」、説明文を追加 |

PC の見た目は変えていない。

## 2. 処理の流れ

1. `Layout` が `isSidebarOpen`（引き出しを開いているか）を持つ
2. ☰ を押す → `setIsSidebarOpen(true)`
3. `SideBar` は props の `isOpen` で `.sidebar.is-open` のクラスを付ける → CSS で左から出てくる
4. 暗い幕を押す → props の `onClose` → `setIsSidebarOpen(false)`
5. ノートを開いて URL が変わる → `Layout` が気づいて閉じる（下の 3 で説明）

> **たとえ（JS）**：ハンバーガーメニューで `menu.classList.toggle("is-open")` するのと同じ。React では、クラスを直接触る代わりに state を変え、その state からクラスを決める。

## 3. 新しく出てきた書き方：「URL が変わったら閉じる」

```tsx
const location = useLocation();
const [prevPathname, setPrevPathname] = useState(location.pathname);
if (location.pathname !== prevPathname) {
	setPrevPathname(location.pathname);
	setIsSidebarOpen(false);
}
```

- **何をしている？**：前回の描画のときの URL を覚えておき、今の URL と比べる。ちがっていたら「ページが変わった」ので閉じる
- **`useLocation`**：React Router のフック。今の URL（`pathname` など）がわかる
- **なぜ `useEffect` ではない？**：`useEffect` の中で state を変えると、「一度描画 → effect → もう一度描画」と 2 回描画が走る。描画中に比べる書き方なら、React が描画の途中でやり直すので 1 回で済む。React 公式ドキュメントで「props（ここでは URL）が変わったときに state を調整する」方法として紹介されている書き方
- **ほかの方法との比較**

| 方法 | 問題 |
| --- | --- |
| ノートの行を押したときに閉じる | 押す場所（お気に入り・検索の結果・ノートを作成…）が多く、全部に書く必要がある |
| サイドバー全体のクリックで閉じる | テーマの切り替えやユーザーメニューを押しても閉じてしまう |
| URL の変化で閉じる（今回） | 「ページが変わった」1 か所で済む |

## 4. CSS のポイント

- **引き出し**：`position: fixed` で画面に固定し、`transform: translateX(-100%)` で左の外に隠す。`.is-open` で `translateX(0)` に戻す。`transform` はアニメーションが軽い
- **☰ のバー**：`position: sticky` で、スクロールしても上に残る
- **PC では出さない**：☰ のバーと暗い幕は、ふだん `display: none`、767px 以下だけ表示
- **`@media (hover: none)`**：マウスのない端末を判定する。画面幅ではなく「乗せる操作ができるか」で分ける

## 5. 自分で説明してみる（2〜3 行）

- なぜ state を `SideBar` ではなく `Layout` に置いた？（ヒント：☰ ボタンはどこにある？）
- なぜ「URL の変化」で閉じることにした？
