// がまん帳用 CORSプロキシ（Cloudflare Worker）
//
// Yahoo!ショッピングAPI・楽天市場API・JANCODE DATABASE は
// Access-Control-Allow-Origin ヘッダを返さないため、GitHub Pages上の
// アプリからブラウザで直接取得できません（CORSブロック）。
// このWorkerを自分のCloudflareアカウントにデプロイし、そのURLを
// アプリの設定「CORSプロキシURL」に入れると、自分のプロキシ経由で
// 取得できるようになります。appidはこのWorkerを通りますが、
// 自分のアカウントのWorkerなので第三者には渡りません。
//
// デプロイ手順（無料）:
//   1. https://dash.cloudflare.com/ にログイン（無料アカウントでOK）
//   2. 左メニュー「Workers & Pages」→「Create」→「Worker」を作成
//   3. エディタの中身を全部消して、このファイルの中身を貼り付ける
//   4.「Deploy」を押す
//   5. 表示される https://<名前>.<アカウント>.workers.dev/ のURLをコピー
//   6. がまん帳の設定「CORSプロキシURL」にそのURLを貼る
//      （例: https://gaman-proxy.example.workers.dev/）
//
// 使い方: GET https://<worker>/?url=<encodeURIComponentした取得先URL>
// 許可ホスト以外は 403 を返します（公開プロキシ化の防止）。

const ALLOWED_HOSTS = new Set([
  "shopping.yahooapis.jp",
  "app.rakuten.co.jp",
  "www.jancode.xyz",
]);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (request.method !== "GET") {
      return new Response("Method Not Allowed", { status: 405, headers: CORS_HEADERS });
    }

    const target = new URL(request.url).searchParams.get("url");
    if (!target) {
      return new Response("Missing ?url= parameter", { status: 400, headers: CORS_HEADERS });
    }

    let targetUrl;
    try {
      targetUrl = new URL(target);
    } catch {
      return new Response("Invalid url", { status: 400, headers: CORS_HEADERS });
    }
    if (targetUrl.protocol !== "https:" || !ALLOWED_HOSTS.has(targetUrl.hostname)) {
      return new Response("Forbidden host", { status: 403, headers: CORS_HEADERS });
    }

    let upstream;
    try {
      upstream = await fetch(targetUrl.toString(), {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36",
          Accept: "application/json, text/html;q=0.9, */*;q=0.8",
          "Accept-Language": "ja,en;q=0.8",
        },
        redirect: "follow",
      });
    } catch {
      return new Response("Upstream fetch failed", { status: 502, headers: CORS_HEADERS });
    }

    const headers = new Headers(CORS_HEADERS);
    const contentType = upstream.headers.get("content-type");
    if (contentType) headers.set("Content-Type", contentType);
    return new Response(upstream.body, { status: upstream.status, headers });
  },
};
