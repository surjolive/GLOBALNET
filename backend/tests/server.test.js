import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer, createStore, hashPassword, verifyPassword } from '../src/server.js'

async function request(server, path, options = {}) {
  const address = server.address()
  const response = await fetch(`http://127.0.0.1:${address.port}${path}`, options)
  const body = await response.json()
  return { response, body }
}

async function startServer() {
  const store = createStore()
  store.save = async () => {}
  const server = createServer(store)
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  return server
}

test('health endpoint does not advertise demo data', async () => {
  const server = await startServer()
  const { response, body } = await request(server, '/v1/health')
  assert.equal(response.status, 200)
  assert.equal(body.status, 'ok')
  assert.equal(body.demo, false)
  await new Promise(resolve => server.close(resolve))
})

test('password hashing verifies and rejects credentials', () => {
  const encoded = hashPassword('A-long-valid-password')
  assert.equal(verifyPassword('A-long-valid-password', encoded), true)
  assert.equal(verifyPassword('wrong-password', encoded), false)
})

test('provider owner approval is required', async () => {
  const server = await startServer()
  const providerAuth = await request(server, '/v1/auth/register', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'provider@example.com', password: 'provider-password' })
  })
  const receiverAuth = await request(server, '/v1/auth/register', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'receiver@example.com', password: 'receiver-password' })
  })

  const providerHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${providerAuth.body.token}` }
  const provider = await request(server, '/v1/providers', { method: 'POST', headers: providerHeaders, body: JSON.stringify({ available: true, maxKbps: 1000 }) })
  const receiverHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${receiverAuth.body.token}` }
  const device = await request(server, '/v1/devices', { method: 'POST', headers: receiverHeaders, body: JSON.stringify({ name: 'Test receiver' }) })
  const requested = await request(server, '/v1/connections/request', { method: 'POST', headers: receiverHeaders, body: JSON.stringify({ providerId: provider.body.id, deviceId: device.body.id }) })

  assert.equal(requested.response.status, 201)
  assert.equal(requested.body.status, 'pending')

  const denied = await request(server, '/v1/connections/approve', { method: 'POST', headers: receiverHeaders, body: JSON.stringify({ connectionId: requested.body.id }) })
  assert.equal(denied.response.status, 403)

  const approved = await request(server, '/v1/connections/approve', { method: 'POST', headers: providerHeaders, body: JSON.stringify({ connectionId: requested.body.id }) })
  assert.equal(approved.response.status, 200)
  assert.equal(approved.body.status, 'approved')

  await new Promise(resolve => server.close(resolve))
})
