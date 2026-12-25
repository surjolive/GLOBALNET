import http from 'node:http'
import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const host = process.env.GLOBALNET_HOST || '127.0.0.1'
const port = Number(process.env.GLOBALNET_PORT || 3001)
const dataFile = process.env.GLOBALNET_DATA_FILE || new URL('../data/globalnet.json', import.meta.url)

export function createStore(initial = {}) {
  let state = {
    users: initial.users || [],
    devices: initial.devices || [],
    providers: initial.providers || [],
    connections: initial.connections || [],
    usage: initial.usage || [],
    audit: initial.audit || []
  }

  const save = async () => {
    if (typeof dataFile === 'string') {
      await fs.mkdir(new URL('../data/', import.meta.url), { recursive: true })
      await fs.writeFile(dataFile, JSON.stringify(state, null, 2))
    } else {
      await fs.mkdir(new URL('../data/', import.meta.url), { recursive: true })
      await fs.writeFile(dataFile, JSON.stringify(state, null, 2))
    }
  }

  return {
    state,
    save,
    replace(next) { state = next },
    get users() { return state.users },
    get devices() { return state.devices },
    get providers() { return state.providers },
    get connections() { return state.connections },
    get usage() { return state.usage },
    get audit() { return state.audit }
  }
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `scrypt:${salt}:${hash}`
}

export function verifyPassword(password, encoded) {
  const [scheme, salt, expected] = encoded.split(':')
  if (scheme !== 'scrypt') return false
  const actual = crypto.scryptSync(password, salt, 64).toString('hex')
  return crypto.timingSafeEqual(Buffer.from(actual, 'hex'), Buffer.from(expected, 'hex'))
}

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
  res.end(JSON.stringify(body))
}

async function readJson(req) {
  let body = ''
  for await (const chunk of req) body += chunk
  if (!body) return {}
  return JSON.parse(body)
}

export function createServer(store) {
  const tokens = new Map()

  const authenticate = req => {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : ''
    return tokens.get(token) || null
  }

  return http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    if (req.method === 'OPTIONS') return res.writeHead(204).end()

    try {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)

      if (req.method === 'GET' && url.pathname === '/v1/health') {
        return json(res, 200, { status: 'ok', service: 'globalnet-api', demo: false })
      }

      if (req.method === 'POST' && url.pathname === '/v1/auth/register') {
        const body = await readJson(req)
        if (!body.email || !body.password || body.password.length < 12) {
          return json(res, 400, { error: 'Email and a password of at least 12 characters are required' })
        }
        if (store.users.some(user => user.email === body.email.toLowerCase())) {
          return json(res, 409, { error: 'Account already exists' })
        }
        const id = crypto.randomUUID()
        store.users.push({ id, email: body.email.toLowerCase(), passwordHash: hashPassword(body.password) })
        await store.save()
        const token = crypto.randomBytes(32).toString('hex')
        tokens.set(token, id)
        return json(res, 201, { token, userId: id })
      }

      if (req.method === 'POST' && url.pathname === '/v1/auth/login') {
        const body = await readJson(req)
        const user = store.users.find(item => item.email === body.email?.toLowerCase())
        if (!user || !verifyPassword(body.password || '', user.passwordHash)) {
          return json(res, 401, { error: 'Invalid credentials' })
        }
        const token = crypto.randomBytes(32).toString('hex')
        tokens.set(token, user.id)
        return json(res, 200, { token, userId: user.id })
      }

      const userId = authenticate(req)
      if (!userId) return json(res, 401, { error: 'Authentication required' })

      if (req.method === 'POST' && url.pathname === '/v1/devices') {
        const body = await readJson(req)
        if (!body.name) return json(res, 400, { error: 'Device name is required' })
        const device = { id: crypto.randomUUID(), ownerId: userId, name: body.name, authorized: true }
        store.devices.push(device)
        await store.save()
        return json(res, 201, device)
      }

      if (req.method === 'GET' && url.pathname === '/v1/devices') {
        return json(res, 200, { devices: store.devices.filter(device => device.ownerId === userId) })
      }

      if (req.method === 'POST' && url.pathname === '/v1/providers') {
        const body = await readJson(req)
        const provider = {
          id: crypto.randomUUID(), ownerId: userId, available: body.available === true,
          maxKbps: Math.max(0, Number(body.maxKbps || 0)),
          dailyLimitMb: Math.max(0, Number(body.dailyLimitMb || 0)),
          sessionLimitMinutes: Math.max(0, Number(body.sessionLimitMinutes || 0))
        }
        store.providers.push(provider)
        await store.save()
        return json(res, 201, provider)
      }

      if (req.method === 'GET' && url.pathname === '/v1/providers') {
        return json(res, 200, { providers: store.providers.filter(provider => provider.available) })
      }

      if (req.method === 'POST' && url.pathname === '/v1/connections/request') {
        const body = await readJson(req)
        if (!body.providerId || !body.deviceId) return json(res, 400, { error: 'Provider and device are required' })
        const provider = store.providers.find(item => item.id === body.providerId && item.available)
        const device = store.devices.find(item => item.id === body.deviceId && item.ownerId === userId)
        if (!provider || !device) return json(res, 404, { error: 'Available provider or authorized device not found' })
        const connection = { id: crypto.randomUUID(), providerId: provider.id, deviceId: device.id, receiverId: userId, status: 'pending', mode: 'unsupported', createdAt: new Date().toISOString() }
        store.connections.push(connection)
        await store.save()
        return json(res, 201, connection)
      }

      if (req.method === 'POST' && url.pathname === '/v1/connections/approve') {
        const body = await readJson(req)
        const connection = store.connections.find(item => item.id === body.connectionId)
        if (!connection) return json(res, 404, { error: 'Connection not found' })
        const provider = store.providers.find(item => item.id === connection.providerId)
        if (!provider || provider.ownerId !== userId) return json(res, 403, { error: 'Only the provider owner may approve this connection' })
        connection.status = 'approved'
        await store.save()
        return json(res, 200, connection)
      }

      if (req.method === 'POST' && url.pathname === '/v1/connections/disconnect') {
        const body = await readJson(req)
        const connection = store.connections.find(item => item.id === body.connectionId)
        if (!connection) return json(res, 404, { error: 'Connection not found' })
        if (connection.receiverId !== userId) {
          const provider = store.providers.find(item => item.id === connection.providerId)
          if (!provider || provider.ownerId !== userId) return json(res, 403, { error: 'Not authorized to disconnect this connection' })
        }
        connection.status = 'disconnected'
        await store.save()
        return json(res, 200, connection)
      }

      if (req.method === 'GET' && url.pathname === '/v1/usage') {
        return json(res, 200, { usage: store.usage })
      }

      return json(res, 404, { error: 'Endpoint not found' })
    } catch (error) {
      json(res, 500, { error: error instanceof SyntaxError ? 'Invalid JSON' : 'Internal server error' })
    }
  })
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let state = {}
  try { state = JSON.parse(await fs.readFile(dataFile, 'utf8')) } catch {}
  const store = createStore(state)
  store.save = async () => {
    await fs.mkdir(new URL('../data/', import.meta.url), { recursive: true })
    await fs.writeFile(dataFile, JSON.stringify(store.state, null, 2))
  }
  createServer(store).listen(port, host, () => console.log(`GLOBALNET API listening at http://${host}:${port}`))
}
