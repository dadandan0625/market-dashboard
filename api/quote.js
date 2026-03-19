// api/quote.js — Vercel Serverless Function
// Yahoo Finance proxy that adds CORS headers
// Deploy to Vercel → this runs server-side, bypassing browser CORS restrictions

export default async function handler(req, res) {
  // CORS preflight
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { symbols } = req.query;
  if (!symbols) return res.status(400).json({ error: 'symbols param required' });

  const symList = symbols.split(',').map(s => s.trim()).slice(0, 20); // max 20

  try {
    const results = await Promise.allSettled(
      symList.map(sym => fetchYahoo(sym))
    );

    const data = {};
    symList.forEach((sym, i) => {
      const r = results[i];
      data[sym] = r.status === 'fulfilled' ? r.value : { error: r.reason?.message };
    });

    // Cache for 60 seconds on Vercel CDN
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=30');
    return res.status(200).json({ data, timestamp: Date.now() });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function fetchYahoo(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`;

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible)',
      'Accept': 'application/json',
    },
  });

  if (!response.ok) throw new Error(`Yahoo returned ${response.status} for ${symbol}`);

  const json = await response.json();
  const result = json?.chart?.result?.[0];
  if (!result) throw new Error(`No data for ${symbol}`);

  const meta = result.meta;
  return {
    symbol: meta.symbol,
    price: meta.regularMarketPrice,
    previousClose: meta.chartPreviousClose ?? meta.previousClose,
    volume: meta.regularMarketVolume ?? null,
    avgVolume: meta.averageDailyVolume3Month ?? meta.averageDailyVolume10Day ?? null,
    currency: meta.currency,
    marketState: meta.marketState,
  };
}
