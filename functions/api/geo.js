function normalizeCountryCode(value) {
  if (typeof value !== 'string') return null;
  const code = value.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || code === 'XX' || code === 'T1') {
    return null;
  }
  return code;
}

export function onRequestGet(context) {
  const cfCountry = context?.request?.cf?.country;
  const headerCountry = context?.request?.headers?.get?.('CF-IPCountry');
  const country =
    normalizeCountryCode(cfCountry) ?? normalizeCountryCode(headerCountry);

  return new Response(
    JSON.stringify({
      country,
      source: 'cloudflare',
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}
