import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'

// Run the production room handler with an ephemeral SQLite equivalent of D1.
export function database() {
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync(new URL('../drizzle/0000_rooms.sql', import.meta.url), 'utf8'))
  return {
    prepare(query) {
      const statement = db.prepare(query)
      return { bind: (...args) => ({
        all: () => ({ results: statement.all(...args) }),
        run: () => ({ meta: statement.run(...args) })
      }) }
    },
    async batch(queries) { return queries.map((q) => q.all()) }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const DB = database()
  const port = Number(process.env.PORT || 8777)
  const worker = (await import('../dist/server/index.js')).default
  createServer(async (req, res) => {
    try {
      const chunks = []
      for await (const c of req) chunks.push(c)
      const request = new Request('http://localhost' + req.url, {
        method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined
      })
      const response = await worker.fetch(request, { DB })
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch (err) {
      console.error(err)
      res.writeHead(500).end()
    }
  }).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + '/'))
}
