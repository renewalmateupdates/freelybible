// Sends every sitemap URL to IndexNow (Bing, Yandex and others). Run after the site's pages change:
//   node scripts/indexnow-submit.mjs
// The key is public by design: it is served at /<key>.txt.
const KEY = 'efabee0bb8bc60055e2ea0699c70c973'
const HOST = 'sacredshelves.com'
const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text()
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
for (let i = 0; i < urls.length; i += 10000) {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls.slice(i, i + 10000) }),
  })
  console.log(`${urls.slice(i, i + 10000).length} URLs: ${res.status}`)
}
