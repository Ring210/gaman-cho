# がまん帳（GitHub Pages PWA）

Androidのホーム画面に追加できる家計簿・衝動買い抑制PWAアプリです。

## 同梱ファイル
- `index.html`：アプリ本体（黄色 `#FACC15` 基調、2px太枠・ハードシャドウUI、ホーム・内訳円グラフ・レシート/JAN読取「買う前にチェック」・減らすルール・週レポート・生活タイムライン・Googleカレンダー `.ics` 連携・通知設定）
- `manifest.json`：PWAマニフェスト
- `sw.js`：Service Worker（オフラインキャッシュ・通知ディープリンク）
- `icon-192.png` / `icon-512.png`：アプリアイコン

## GitHub Pages 公開手順
1. このZIPを解凍し、中身（`index.html`、`manifest.json`、`sw.js`、`icon-192.png`、`icon-512.png`）をGitHubリポジトリのルートにアップロードします。
2. リポジトリの **Settings > Pages** で Branch を `main`（フォルダ `/ (root)`）に設定して保存します。
3. 公開URL（`https://<ユーザー名>.github.io/<リポジトリ名>/`）をAndroidのChromeで開き、メニュー（`⋮`）から「**ホーム画面に追加**」を実行してください。
