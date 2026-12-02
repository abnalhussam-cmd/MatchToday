// Cloudflare Worker: secure Sportmonks proxy for MatchToday.
// Add a Worker secret named SPORTMONKS_TOKEN in Cloudflare.
// Deploy as a NEW Worker; do not replace the existing matchtoday-api Worker.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff"
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
    if (request.method !== "GET") return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });
    if (!env.SPORTMONKS_TOKEN) return Response.json({ error: "SPORTMONKS_TOKEN is not configured in Cloudflare" }, { status: 500, headers: corsHeaders });

    const path = url.searchParams.get("path");
    if (!path || !path.startsWith("/football/") || path.includes("://")) {
      return Response.json({ error: "Invalid Sportmonks path" }, { status: 400, headers: corsHeaders });
    }
    try {
      const upstream = new URL(`https://api.sportmonks.com/v3${path}`);
      if (upstream.hostname !== "api.sportmonks.com" || !upstream.pathname.startsWith("/v3/football/")) {
        return Response.json({ error: "Invalid API endpoint" }, { status: 400, headers: corsHeaders });
      }
      upstream.searchParams.set("api_token", env.SPORTMONKS_TOKEN);
      const response = await fetch(upstream.toString(), { headers: { Accept: "application/json" } });
      const body = await response.text();
      return new Response(body, { status: response.status, headers: {
        ...corsHeaders,
        "Cache-Control": response.ok ? "public, max-age=60, s-maxage=60" : "no-store"
      }});
    } catch {
      return Response.json({ error: "Sportmonks request failed" }, { status: 502, headers: corsHeaders });
    }
  }
};
