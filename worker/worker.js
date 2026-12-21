// language: JavaScript, file: worker.js
// Cloudflare Worker: проксирует GET/POST запросы и добавляет CORS-заголовки.
export default {
  async fetch(request) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "*"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    const target = url.searchParams.get("url");
    if (!target) {
      return new Response(JSON.stringify({ error: "missing url" }), {
        status: 400,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }

    try {
      const init = {
        method: request.method,
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; OSINTBoard/1.0)",
          "Accept": "application/json"
        }
      };

      if (request.method !== "GET" && request.method !== "HEAD") {
        init.body = await request.text();
        if (request.headers.get("Content-Type")) {
          init.headers["Content-Type"] = request.headers.get("Content-Type");
        }
      }

      const r = await fetch(target, init);
      const body = await r.arrayBuffer();

      return new Response(body, {
        status: r.status,
        headers: {
          ...cors,
          "Content-Type": r.headers.get("Content-Type") || "application/json"
        }
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: String(e) }), {
        status: 502,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }
  }
};
