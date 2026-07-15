import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from './app.js'

test('health endpoint responds ok', async () => {
  const app = createApp()
  const server = app.listen(0)

  try {
    await new Promise((resolve) => server.once('listening', resolve))
    const address = server.address()
    const response = await fetch(`http://127.0.0.1:${address.port}/api/health`)
    assert.equal(response.status, 200)
    const body = await response.json()
    assert.equal(body.ok, true)
  } finally {
    await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())))
  }
})
