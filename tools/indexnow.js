// Tells Bing, Yandex and the other search engines of IndexNow that the pages have changed. Google does not take part.
// Run it after the site is published. The key is public: the file with it proves that the site is ours.
const fs = require('fs'), path = require('path');
const KEY = '7430daad6077009e6d3df2b6948c6bd2', DOCS = path.join(__dirname, '../docs');
const urlList = [...fs.readFileSync(path.join(DOCS, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)</g)].map(m => m[1]);
fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(urlList[0]).host, key: KEY, keyLocation: `${urlList[0]}${KEY}.txt`, urlList }),
}).then(async answer => {
  console.log('IndexNow:', answer.status, await answer.text(), urlList.length, 'pages'); // 200 or 202 = accepted
  if (!answer.ok) process.exitCode = 1;
});
