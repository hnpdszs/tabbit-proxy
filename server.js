const http = require('http');
const https = require('https');

const PORT = process.env.PORT || 3000;
const TARGET = 'https://web.tabbit.ai';

const ALLOWED = [
  '/api/v1/chat/completion',
  '/chat/sign-key',
  '/api/v1/chat/models',
  '/api/models',
  '/health',
];

const server = http.createServer((req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  const url = new URL(req.url, `http://localhost:${PORT}`);

  // Health check
  if (url.pathname === '/' || url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', proxy: 'tabbit-render', target: TARGET, time: new Date().toISOString() }));
    return;
  }

  // Build target URL
  const targetUrl = TARGET + req.url;
  const targetParsed = new URL(targetUrl);

  // Copy headers, fix Origin/Referer
  const headers = { ...req.headers };
  delete headers['host'];
  headers['origin'] = 'https://web.tabbit.ai';
  headers['referer'] = 'https://web.tabbit.ai/';

  const opts = {
    hostname: targetParsed.hostname,
    port: 443,
    path: targetParsed.pathname + targetParsed.search,
    method: req.method,
    headers: headers,
  };

  const proxy = https.request(opts, (proxyRes) => {
    // Remove restrictive headers
    const rh = { ...proxyRes.headers };
    delete rh['content-security-policy'];
    delete rh['x-frame-options'];
    delete rh['transfer-encoding']; // let node handle it
    rh['access-control-allow-origin'] = '*';
    res.writeHead(proxyRes.statusCode, rh);
    proxyRes.pipe(res);
  });

  proxy.on('error', (e) => {
    console.error('Proxy error:', e.message);
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Proxy error', message: e.message }));
  });

  req.pipe(proxy);
});

server.listen(PORT, () => {
  console.log(`Tabbit proxy running on port ${PORT}`);
});
