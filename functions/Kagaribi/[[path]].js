const UPSTREAM_RAW = "https://raw.githubusercontent.com/SiIverAsh/Kagaribi/gh-pages";
const UPSTREAM_CDN = "https://cdn.jsdelivr.net/gh/SiIverAsh/Kagaribi@gh-pages";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

function contentTypeFor(subpath) {
  const lower = subpath.toLowerCase();
  if (lower.endsWith(".json")) return "application/json; charset=utf-8";
  if (lower.endsWith(".md")) return "text/markdown; charset=utf-8";
  if (lower.endsWith(".patch") || lower.endsWith(".diff")) return "text/x-diff; charset=utf-8";
  return "text/plain; charset=utf-8";
}

async function fetchUpstream(encodedPath) {
  const opts = { cf: { cacheTtl: 300, cacheEverything: true } };
  let res;
  try {
    res = await fetch(`${UPSTREAM_RAW}/${encodedPath}`, opts);
    if (res.status < 500) return res;
  } catch (_) {
    // Fall through to jsDelivr mirror
  }
  return fetch(`${UPSTREAM_CDN}/${encodedPath}`, opts);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderDashboardHtml(origin, report) {
  const summary = report?.summary || {};
  const sources = Array.isArray(report?.sources) ? report.sources : [];
  const base = `${origin}/Kagaribi/`;
  const rows = sources
    .map((s) => {
      const l1 = s.l1?.status === "passed" ? `${Math.round(s.l1.latency_ms)}ms` : (s.l1?.reason || "-");
      const l2 = s.l2?.status === "passed" ? `${Math.round(s.l2.latency_ms)}ms` : (s.l2?.reason || "-");
      const l3 = s.l3?.status === "passed" ? `${Math.round(s.l3.latency_ms)}ms` : (s.l3?.reason || "-");
      const total = s.total_latency_ms > 0 ? `${Math.round(s.total_latency_ms)}ms` : "-";
      return `<tr>
        <td class="c">${escapeHtml(s.badge)}</td>
        <td class="mono fw">${escapeHtml(s.name)}</td>
        <td class="mono muted">v${escapeHtml(s.api)} ${escapeHtml(s.search_mode)}/${escapeHtml(s.chapter_mode)}</td>
        <td class="c">${s.deprecated ? '<span class="muted">?</span>' : "??"}</td>
        <td class="mono r">${escapeHtml(l1)}</td>
        <td class="mono r">${escapeHtml(l2)}</td>
        <td class="mono r">${escapeHtml(l3)}</td>
        <td class="mono r">${escapeHtml(total)}</td>
        <td class="ellipsis" title="${escapeHtml(s.diagnosis_summary || "")}">${escapeHtml(s.diagnosis_summary || "")}</td>
      </tr>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kagaribi ? Kazumi ?????</title>
  <style>
    :root { color-scheme: dark light; --bg: #0f1117; --card: #161922; --border: #262b38; --fg: #e6e9ef; --muted: #8b93a7; --accent: #58a6ff; }
    @media (prefers-color-scheme: light) { :root { --bg: #f7f8fa; --card: #ffffff; --border: #e2e6ef; --fg: #1f2328; --muted: #656d76; --accent: #0969da; } }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 20px; font: 12px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif; background: var(--bg); color: var(--fg); }
    .wrap { max-width: 1180px; margin: 0 auto; }
    .hdr { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 12px; }
    h1 { margin: 0; font-size: 16px; font-weight: 600; }
    .meta { color: var(--muted); font-size: 12px; }
    .feeds { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 8px; margin-bottom: 14px; }
    .feed-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; background: var(--card); border: 1px solid var(--border); border-radius: 6px; }
    .feed-label { font-weight: 600; white-space: nowrap; }
    .feed-url { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11px; color: var(--accent); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    button { cursor: pointer; font-size: 11px; padding: 3px 8px; border-radius: 4px; border: 1px solid var(--border); background: transparent; color: var(--fg); white-space: nowrap; }
    button:hover { border-color: var(--accent); color: var(--accent); }
    .tbl-wrap { background: var(--card); border: 1px solid var(--border); border-radius: 6px; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    th, td { padding: 5px 8px; border-bottom: 1px solid var(--border); white-space: nowrap; font-size: 12px; text-align: left; }
    th { color: var(--muted); font-weight: 600; font-size: 11px; }
    tr:last-child td { border-bottom: none; }
    .c { text-align: center; } .r { text-align: right; } .fw { font-weight: 600; font-size: 13px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; }
    .muted { color: var(--muted); }
    .ellipsis { overflow: hidden; text-overflow: ellipsis; }
    a { color: var(--accent); text-decoration: none; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="hdr">
      <h1>?? Kagaribi ? Kazumi ???????</h1>
      <div class="meta">???${escapeHtml(report?.generated_at || "-")} ? ?? ${summary.healthy ?? 0} / ?? ${summary.degraded ?? 0} / ?? ${summary.dead ?? 0} ? <a href="/Kagaribi/index.json">index.json</a> ? <a href="/Kagaribi/diagnostics.md">diagnostics.md</a> ? <a href="/Kagaribi/patches/upstream-fixes.patch">upstream.patch</a></div>
    </div>
    <div class="feeds">
      <div class="feed-item"><span class="feed-label">???? (${summary.healthy ?? 0})</span><span class="feed-url" id="u1">${base}</span><button onclick="cp('u1',this)">??</button></div>
      <div class="feed-item"><span class="feed-label">??????</span><span class="feed-url" id="u2">${base}with-captcha/</span><button onclick="cp('u2',this)">??</button></div>
      <div class="feed-item"><span class="feed-label">???? (${summary.active_healthy ?? 0})</span><span class="feed-url" id="u3">${base}active/</span><button onclick="cp('u3',this)">??</button></div>
    </div>
    <div class="tbl-wrap">
      <table>
        <thead>
          <tr>
            <th style="width:42px" class="c">??</th>
            <th style="width:115px">???</th>
            <th style="width:115px">??</th>
            <th style="width:48px" class="c">??</th>
            <th style="width:76px" class="r">L1</th>
            <th style="width:90px" class="r">L2</th>
            <th style="width:90px" class="r">L3</th>
            <th style="width:68px" class="r">???</th>
            <th>????</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>
  <script>
    function cp(id, btn) {
      navigator.clipboard.writeText(document.getElementById(id).textContent).then(function () {
        var old = btn.textContent; btn.textContent = "???"; setTimeout(function () { btn.textContent = old; }, 1200);
      });
    }
  </script>
</body>
</html>`;
}

export async function onRequest(context) {
  const { request, params } = context;
  const method = request.method.toUpperCase();

  if (method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (method !== "GET" && method !== "HEAD") {
    return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
      status: 405,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8" },
    });
  }

  const rawPath = params.path;
  const segments = (Array.isArray(rawPath) ? rawPath : rawPath ? [String(rawPath)] : [])
    .map((s) => s.trim())
    .filter(Boolean);

  for (const seg of segments) {
    if (seg === "." || seg === ".." || seg.includes("\\")) {
      return new Response(JSON.stringify({ error: "Invalid path" }), {
        status: 400,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8" },
      });
    }
  }

  const joined = segments.join("/");
  const accept = request.headers.get("accept") || "";

  // Root /Kagaribi or /Kagaribi/: render compact HTML dashboard for browsers, or index.json for JSON clients
  if (!joined) {
    if (accept.includes("application/json") && !accept.includes("text/html")) {
      const idxRes = await fetchUpstream("index.json");
      return new Response(method === "HEAD" ? null : idxRes.body, {
        status: idxRes.status,
        headers: {
          ...CORS_HEADERS,
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "public, max-age=300",
        },
      });
    }

    const repRes = await fetchUpstream("report.json");
    if (repRes.ok) {
      const report = await repRes.json();
      const origin = new URL(request.url).origin;
      const html = renderDashboardHtml(origin, report);
      return new Response(method === "HEAD" ? null : html, {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "public, max-age=300",
        },
      });
    }
  }

  // Sub-channel directory root (/Kagaribi/active/ or /Kagaribi/with-captcha/) -> serve its index.json
  const targetSegments =
    joined === "active" || joined === "with-captcha" ? [...segments, "index.json"] : segments;
  const encodedPath = targetSegments.map((s) => encodeURIComponent(s)).join("/");
  const upstreamRes = await fetchUpstream(encodedPath);

  if (!upstreamRes.ok) {
    return new Response(
      method === "HEAD" ? null : JSON.stringify({ error: "Not Found", path: joined }),
      {
        status: upstreamRes.status === 404 ? 404 : 502,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8" },
      },
    );
  }

  return new Response(method === "HEAD" ? null : upstreamRes.body, {
    status: 200,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": contentTypeFor(targetSegments[targetSegments.length - 1] || ""),
      "Cache-Control": "public, max-age=300",
      "X-Kagaribi-Feed": "gh-pages",
    },
  });
}
