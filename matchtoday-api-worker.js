/**
 * MatchToday secure API proxy for Cloudflare Workers.
 * Add these Worker secrets in Cloudflare:
 *   RAPIDAPI_KEY     = the RapidAPI key supplied for api-football-v1
 *   APISPORTS_KEY    = the API-FOOTBALL key supplied for v3.football.api-sports.io
 * Optional variable:
 *   ALLOWED_ORIGIN   = exact public site origin, e.g. https://example.netlify.app
 */
const corsHeaders = (origin, env) => {
  const allowed = env.ALLOWED_ORIGIN || '*';
  return {
    'Access-Control-Allow-Origin': allowed === '*' ? '*' : (origin === allowed ? allowed : 'null'),
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
};

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const cors = corsHeaders(origin, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: cors });

    const url = new URL(request.url);
    const provider = url.pathname.replace(/^\//, '').toLowerCase();
    const path = url.searchParams.get('path') || '';
    if (!['rapid', 'apisports'].includes(provider) || !path.startsWith('/') || path.startsWith('//') || path.includes('..')) {
      return new Response('Invalid API route', { status: 400, headers: cors });
    }

    let target, headers = {};
    if (provider === 'rapid') {
      if (!env.RAPIDAPI_KEY) return new Response('RAPIDAPI_KEY secret is missing', { status: 503, headers: cors });
      target = `https://api-football-v1.p.rapidapi.com/v3${path}`;
      headers = { 'X-RapidAPI-Key': env.RAPIDAPI_KEY, 'X-RapidAPI-Host': 'api-football-v1.p.rapidapi.com' };
    } else {
      if (!env.APISPORTS_KEY) return new Response('APISPORTS_KEY secret is missing', { status: 503, headers: cors });
      target = `https://v3.football.api-sports.io${path}`;
      headers = { 'x-apisports-key': env.APISPORTS_KEY };
    }

    try {
      const upstream = await fetch(target, { method: 'GET', headers });
      const body = await upstream.text();
      return new Response(body, {
        status: upstream.status,
        headers: {
          ...cors,
          'Content-Type': upstream.headers.get('Content-Type') || 'application/json; charset=utf-8',
          'Cache-Control': 'no-store'
        }
      });
    } catch (error) {
      return new Response(JSON.stringify({ error: 'Upstream API request failed' }), {
        status: 502, headers: { ...cors, 'Content-Type': 'application/json' }
      });
    }
  }
};
