// Forwards /api/* to the Fandahom backend, so the browser only ever talks to
// this site (no CORS problems, and the login cookie is first-party).
//
// Why this is a function and not a redirect rule: Django checks the request's
// Origin header. A redirect rule can only ADD an Origin header, so the backend
// received the browser's own Origin and the backend's one glued together and
// rejected it. Here we replace the header properly.

const BACKEND = "https://api-test-v1.fandahom.com";

export default async (request) => {
  const url = new URL(request.url);
  const target = BACKEND + url.pathname.replace(/^\/api/, "") + url.search;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.set("origin", BACKEND);
  headers.set("referer", BACKEND + "/");

  const hasBody = !["GET", "HEAD"].includes(request.method);

  let upstream;
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: "manual",
    });
  } catch {
    return new Response(JSON.stringify({ error: "Can't reach the server." }), {
      status: 502,
      headers: { "content-type": "application/json" },
    });
  }

  // Pass the reply back. Cookies are re-issued without a Domain so the browser
  // keeps them for this site instead of rejecting them.
  const out = new Headers();
  upstream.headers.forEach((value, key) => {
    const k = key.toLowerCase();
    if (k === "set-cookie" || k === "content-encoding" || k === "content-length") return;
    out.append(key, value);
  });
  const cookies =
    typeof upstream.headers.getSetCookie === "function" ? upstream.headers.getSetCookie() : [];
  for (const cookie of cookies) {
    out.append("set-cookie", cookie.replace(/;\s*domain=[^;]*/i, ""));
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: out,
  });
};

export const config = { path: "/api/*" };
