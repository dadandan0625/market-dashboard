// api/history.js — Vercel Serverless Function
// Returns normalized % change series for charting

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { symbol, range = '1mo', interval = '1d' } = req.query;
  if (!symbol) return res.status(400).json({ error: 'symbol param required' });

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}`;
    const r = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible)', 'Accept': 'application/json' },
    });
    if (!r.ok) throw new Error(`Yahoo ${r.status}`);

    const json = await r.json();
    const result = json?.chart?.result?.[0];
    if (!result) throw new Error('No data');

    const timestamps = result.timestamp ?? [];
    const closes = result.indicators?.quote?.[0]?.close ?? [];

    const series = timestamps
      .map((t, i) => ({
        date: new Date(t * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        close: closes[i],
      }))
      .filter(p => p.close != null);

    // Normalize to % change from first close
    const base = series[0]?.close ?? 1;
    const normalized = series.map(p => ({
      date: p.date,
      pct: +((p.close / base - 1) * 100).toFixed(2),
    }));

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=60');
    return res.status(200).json({ symbol, series: normalized, timestamp: Date.now() });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
