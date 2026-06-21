const https = require('https');

function check(url) {
  console.log('Checking URL:', url);
  const parsedUrl = new URL(url);
  const req = https.request({
    hostname: parsedUrl.hostname,
    path: parsedUrl.pathname + parsedUrl.search,
    method: 'HEAD',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    }
  }, (res) => {
    console.log('Status code:', res.statusCode);
    console.log('Headers:', JSON.stringify(res.headers, null, 2));
    if (res.statusCode === 302 || res.statusCode === 301 || res.statusCode === 307 || res.statusCode === 308) {
      check(res.headers.location);
    }
  });
  req.on('error', (err) => console.error(err));
  req.end();
}

check('https://github.com/haixuchi80-sketch/22222222/archive/refs/heads/main.zip');
