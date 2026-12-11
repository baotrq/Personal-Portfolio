// Prints download counts per app and platform from Cloudflare Analytics Engine.
//   CF_ACCOUNT_ID=… CF_API_TOKEN=… npm run downloads            (last 7 days)
//   CF_ACCOUNT_ID=… CF_API_TOKEN=… npm run downloads -- 30      (last 30 days)
// The token needs the "Account Analytics: Read" permission.
const days = Number(process.argv[2] ?? 7);
const { CF_ACCOUNT_ID, CF_API_TOKEN } = process.env;
if (!CF_ACCOUNT_ID || !CF_API_TOKEN) {
  console.error("Set CF_ACCOUNT_ID and CF_API_TOKEN first (see the comment at the top of this file).");
  process.exit(1);
}

async function query(sql) {
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/analytics_engine/sql`, {
    method: "POST",
    headers: { Authorization: `Bearer ${CF_API_TOKEN}` },
    body: sql,
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return (await res.json()).data;
}

const since = `timestamp > NOW() - INTERVAL '${days}' DAY`;
const byPlatform = await query(
  `SELECT blob1 AS app, blob2 AS platform, SUM(_sample_interval) AS downloads
   FROM portfolio_downloads WHERE ${since} GROUP BY app, platform ORDER BY app, downloads DESC`
);
const fromApps = await query(
  `SELECT blob5 AS browser, SUM(_sample_interval) AS downloads
   FROM portfolio_downloads WHERE ${since} AND blob5 != '' GROUP BY browser ORDER BY downloads DESC`
);

console.log(`Downloads, last ${days} days\n`);
console.table(byPlatform.map((r) => ({ app: r.app, platform: r.platform, downloads: Number(r.downloads) })));
if (fromApps.length) {
  console.log("\nStarted inside an app's browser:");
  console.table(fromApps.map((r) => ({ from: r.browser, downloads: Number(r.downloads) })));
}
