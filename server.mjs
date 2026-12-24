import { createServer } from 'node:http'

// Branch-only E2E trigger for DeployPilot Agent authentication fix.

const port = Number.parseInt(process.env.PORT || '3000', 10)

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#101827">
    <title>DeployPilot · Live deployment verified</title>
    <style>
      :root { color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, sans-serif; }
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: radial-gradient(circle at top, #1b3150, #101827 60%); color: #edf4ff; }
      main { width: min(640px, calc(100% - 40px)); padding: 38px; border: 1px solid #30445f; border-radius: 22px; background: rgba(15, 25, 40, .88); box-shadow: 0 24px 80px #0006; }
      .mark { display: inline-flex; padding: 7px 11px; border: 1px solid #2b785c; border-radius: 999px; color: #9cf0c5; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; }
      h1 { margin: 22px 0 12px; font-size: clamp(30px, 6vw, 46px); letter-spacing: -.04em; }
      p { color: #b6c5d9; line-height: 1.7; }
      code { color: #b7d4ff; background: #1b2a40; padding: 3px 7px; border-radius: 6px; }
      .check { margin-top: 24px; padding: 16px; border-radius: 12px; background: #122d27; color: #a9f0cb; }
      footer { margin-top: 28px; font-size: 12px; color: #8294ad; }
    </style>
  </head>
  <body>
    <main>
      <span class="mark">● Deployment healthy</span>
      <h1>It works. It's live.</h1>
      <p>This application was built from a public GitHub repository, packaged as a Docker image, and started by a DeployPilot VPS Agent.</p>
      <div class="check">✓ Container is responding to HTTP requests.</div>
      <p>Health endpoint: <code>/health</code></p>
      <footer>DeployPilot live-test fixture · Redeployment verification v2 · Node.js HTTP server · Port 3000</footer>
    </main>
  </body>
</html>`

const server = createServer((request, response) => {
  if (request.url === '/health') {
    response.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
    response.end(JSON.stringify({ status: 'ok', service: 'deploypilot-test', timestamp: new Date().toISOString() }))
    return
  }

  if (request.url === '/' || request.url === '/index.html') {
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })
    response.end(html)
    return
  }

  response.writeHead(404, { 'content-type': 'application/json; charset=utf-8' })
  response.end(JSON.stringify({ error: 'not_found' }))
})

server.listen(port, '0.0.0.0', () => {
  console.log(`DeployPilot test app listening on 0.0.0.0:${port}`)
})

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => server.close(() => process.exit(0)))
}
