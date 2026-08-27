# Focus List

Tauri v2で作ったWindows向けのシンプルなTodoアプリです。

## 起動

```bash
npm install
npm run tauri dev
```

## Windows用インストーラーの作成

```bash
npm run tauri build
```

TodoデータはWebViewの`localStorage`に保存されます。追加、完了切替、削除、表示フィルター、完了済み一括削除に対応しています。

## アプリの構成

このアプリは、ViteでビルドしたHTML／CSS／JavaScriptの画面を、Tauri v2でWindowsデスクトップアプリとして表示する構成です。

```text
tauri_learn/
├─ index.html                 # アプリ画面のHTML
├─ src/
│  ├─ main.js                 # Todo操作、状態管理、localStorage保存
│  └─ styles.css              # 画面レイアウトとスタイル
├─ vite.config.js             # Vite開発サーバー設定（ポート1420）
├─ package.json               # npmスクリプトとフロントエンド依存関係
├─ src-tauri/
│  ├─ src/main.rs             # Windows実行ファイルのエントリーポイント
│  ├─ src/lib.rs              # Tauriアプリの起動処理
│  ├─ tauri.conf.json         # ウィンドウ、ビルド、バンドル設定
│  ├─ icons/icon.ico          # Windows用アプリアイコン
│  └─ Cargo.toml              # Rust／Tauri依存関係
└─ README.md
```

## 採用技術

- **Tauri v2**: Rustをバックエンドにした軽量なWindowsデスクトップアプリ基盤
- **Vite**: フロントエンドの開発サーバーと本番ビルド
- **Vanilla JavaScript**: UI状態とTodo操作を管理。追加のUIフレームワークは不使用
- **HTML／CSS**: レスポンシブなTodo画面を構成
- **localStorage**: TodoデータをWebView内に保存

## 仕様

### Todoデータ

Todoは次の形式で管理され、`focus-list-todos`というキーで保存されます。

```json
{
  "id": "一意なID",
  "text": "タスクの内容",
  "completed": false
}
```

アプリ起動時に保存済みデータを読み込み、追加・完了切替・削除のたびに自動保存します。データは同じWindowsユーザーのアプリWebView内に保存されるため、現状はクラウド同期や複数端末間の共有には対応していません。

### 画面機能

- 入力欄にタスクを入力し、`Enter`または「追加」で登録
- チェックボタンで完了／未完了を切り替え
- ×ボタンで個別削除
- 「すべて」「未完了」「完了済み」で表示を切り替え
- 「完了を削除」で完了済みタスクを一括削除
- 未完了タスク数と自動保存状態を画面下部に表示

### Windows向け設定

- ウィンドウタイトルは`Focus List — Todo`
- 初期サイズは820×760、最小サイズは420×620
- x64向けにMSIとNSISインストーラーを生成
- WebView2は`embedBootstrapper`設定を使用
- 現在の構成はWindowsデスクトップ向けで、モバイル向け設定は使用しません

## 開発時の流れ

1. `npm run tauri dev`でVite開発サーバーとTauriアプリを起動
2. JavaScript／CSSを変更すると、Viteのホットリロードで画面を更新
3. `npm run build`でフロントエンド単体をビルド
4. `npm run tauri build`でWindows用実行ファイルとインストーラーを生成

生成物は`src-tauri/target/release/`以下に出力されます。
