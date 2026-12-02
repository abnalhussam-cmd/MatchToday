// Netlify Function: secure Sportmonks API proxy.
// Reads SPORTMONKS_TOKEN from Netlify environment variables; never expose it to the browser.
exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };

  if (event.httpMethod !== "GET") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  const token = process.env.SPORTMONKS_TOKEN;
  if (!token) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: "SPORTMONKS_TOKEN is not configured in Netlify" }) };
  }

  try {
    const rawPath = event.queryStringParameters?.path;
    if (!rawPath || typeof rawPath !== "string" || !rawPath.startsWith("/football/")) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Invalid Sportmonks path" }) };
    }

    // Only allow relative Football API paths to prevent this function becoming an open proxy.
    const upstream = new URL(`https://api.sportmonks.com/v3${rawPath}`);
    if (upstream.hostname !== "api.sportmonks.com" || !upstream.pathname.startsWith("/v3/football/")) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Invalid API endpoint" }) };
    }

    upstream.searchParams.set("api_token", token);

    const response = await fetch(upstream.toString(), {
      method: "GET",
      headers: { "Accept": "application/json" }
    });

    const body = await response.text();
    return {
      statusCode: response.status,
      headers: {
        ...headers,
        "Cache-Control": response.ok ? "public, max-age=60, s-maxage=60" : "no-store"
      },
      body
    };
  } catch (error) {
    return {
      statusCode: 502,
      headers,
      body: JSON.stringify({ error: "Sportmonks request failed" })
    };
  }
};
