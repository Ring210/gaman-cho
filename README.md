# がまん帳（GitHub Pages PWA）

Androidのホーム画面に追加できる家計簿・衝動買い抑制PWAアプリです。

## 同梱ファイル
- `index.html`：アプリ本体（黄色 `#FACC15` 基調、2px太枠・ハードシャドウUI、ホーム・内訳円グラフ・レシート/JAN読取「買う前にチェック」・減らすルール・週レポート・生活タイムライン・Googleカレンダー `.ics` 連携・通知設定）
- `manifest.json`：PWAマニフェスト
- `sw.js`：Service Worker（オフラインキャッシュ・通知ディープリンク）
- `icon-192.png` / `icon-512.png`：アプリアイコン
- `cors-proxy-worker.js`：JAN商品名検索用のCORSプロキシ（Cloudflare Workerテンプレート、下記参照）

## GitHub Pages 公開手順
1. このZIPを解凍し、中身（`index.html`、`manifest.json`、`sw.js`、`icon-192.png`、`icon-512.png`）をGitHubリポジトリのルートにアップロードします。
2. リポジトリの **Settings > Pages** で Branch を `main`（フォルダ `/ (root)`）に設定して保存します。
3. 公開URL（`https://<ユーザー名>.github.io/<リポジトリ名>/`）をAndroidのChromeで開き、メニュー（`⋮`）から「**ホーム画面に追加**」を実行してください。

## JAN商品名検索とCORSプロキシ

バーコード（JANコード）を読み取ると、次の順で商品名を自動検索します。

1. ローカルキャッシュ（過去に保存した商品。2回目以降は即時・オフライン）
2. Open Food / Products / Beauty Facts API（キー不要。日本の商品の収録は部分的）
3. Yahoo!ショッピング商品検索API（`jan_code`検索）→ 楽天市場API
4. JANCODE DATABASE（jancode.xyz）のスクレイピング

### Yahoo! appid の登録（任意・推奨）

1. [Yahoo!デベロッパーネットワーク](https://e.developer.yahoo.co.jp/dashboard/)にYahoo! JAPAN IDでログイン
2. 「新しいアプリケーションを開発」→ ID連携は「利用しない」、利用者情報は「個人」、アプリケーション名とサイトURLを入力して登録
3. 発行された Client ID（アプリケーションID）を、アプリの設定「Yahoo!ショッピング appid」に貼る

### CORSプロキシが必要な理由と設定

Yahoo!・楽天・JANCODE DATABASE は `Access-Control-Allow-Origin` ヘッダを返さないため、GitHub Pages上のアプリからブラウザで直接取得できません（CORSブロック。JSONPも不可）。公開CORSプロキシは不安定なので、無料のCloudflare Workerを自分のプロキシとして使うのが安定します。appidは自分のWorkerを通るだけで、第三者には渡りません。

1. [Cloudflareダッシュボード](https://dash.cloudflare.com/)にログイン（無料アカウントでOK）
2. 「Workers & Pages」→「Create」→「Worker」を作成
3. エディタの中身を全部消して、同梱の `cors-proxy-worker.js` の中身を貼り付け、「Deploy」
4. 表示される `https://<名前>.<アカウント>.workers.dev/` のURLを、アプリの設定「CORSプロキシURL」に貼る

プロキシURLに `{url}` を含めると、その位置に取得先URLが埋め込まれます（例: `https://xxx.workers.dev/?url={url}`）。含めない場合は `?url=` が自動で付きます。Workerは `shopping.yahooapis.jp` / `app.rakuten.co.jp` / `www.jancode.xyz` 以外への取得を403で拒否します。
