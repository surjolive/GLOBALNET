import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { motion } from 'framer-motion'
import {
  Activity, BarChart3, CircleUserRound, Globe2, LayoutDashboard, Link2,
  Map, Radio, Router, Search, Settings, ShieldCheck, Share2, Users, Wifi
} from 'lucide-react'

const API_URL = import.meta.env.VITE_GLOBALNET_API_URL || 'http://127.0.0.1:3001'

async function api(path: string, options: RequestInit = {}, token = '') {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  })
  const body = await response.json()
  if (!response.ok) throw new Error(body.error || 'Request failed')
  return body
}

const navItems = [
  ['Dashboard', LayoutDashboard], ['Share Internet', Share2], ['Receive Internet', Radio],
  ['Nearby Devices', Users], ['My Connections', Link2], ['Network Map', Map],
  ['Bandwidth Monitor', BarChart3], ['Security Center', ShieldCheck],
  ['Settings', Settings], ['About GLOBALNET', CircleUserRound]
] as const

function NetworkScene() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, host.clientWidth / host.clientHeight, 0.1, 100)
    camera.position.set(0, 1.2, 8)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(host.clientWidth, host.clientHeight)
    host.appendChild(renderer.domElement)

    const nodePositions = [
      new THREE.Vector3(-4.2, 0.2, 0), new THREE.Vector3(-1.5, 0.8, 0.2),
      new THREE.Vector3(1.4, -0.1, -0.1), new THREE.Vector3(4.2, 0.4, 0)
    ]
    const nodeGeometry = new THREE.SphereGeometry(0.22, 20, 20)
    nodePositions.forEach((position, index) => {
      const material = new THREE.MeshBasicMaterial({ color: index === 1 || index === 2 ? 0x7b61ff : 0x2ed9ff })
      const node = new THREE.Mesh(nodeGeometry, material)
      node.position.copy(position)
      scene.add(node)
    })

    for (let index = 0; index < nodePositions.length - 1; index++) {
      const points = [nodePositions[index], nodePositions[index + 1]]
      const geometry = new THREE.BufferGeometry().setFromPoints(points)
      const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: 0x2ed9ff, transparent: true, opacity: 0.72 }))
      scene.add(line)
    }

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(5.7, 0.012, 8, 120),
      new THREE.MeshBasicMaterial({ color: 0x314b75, transparent: true, opacity: 0.5 })
    )
    ring.rotation.x = Math.PI / 2
    ring.position.y = -1.1
    scene.add(ring)

    let frame = 0
    const animate = () => {
      frame = requestAnimationFrame(animate)
      ring.rotation.z += 0.0018
      camera.position.x = Math.sin(Date.now() * 0.00018) * 0.25
      camera.lookAt(0, 0, 0)
      renderer.render(scene, camera)
    }
    animate()

    const resize = () => {
      camera.aspect = host.clientWidth / host.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(host.clientWidth, host.clientHeight)
    }
    window.addEventListener('resize', resize)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      renderer.dispose()
      host.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={hostRef} className="network-canvas" aria-label="Network architecture visualization" />
}

function StatCard({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: typeof Wifi }) {
  return (
    <motion.article className="stat-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div className="stat-icon"><Icon size={18} /></div>
      <div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>
    </motion.article>
  )
}

export default function App() {
  const [active, setActive] = useState('Dashboard')
  const [token, setToken] = useState(() => localStorage.getItem('globalnet-token') || '')
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline'>('checking')
  const [sharing, setSharing] = useState(false)
  const [providerId, setProviderId] = useState('')
  const [requested, setRequested] = useState(false)
  const [notice, setNotice] = useState('')
  const [authOpen, setAuthOpen] = useState(false)
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')

  const isDashboard = active === 'Dashboard'

  useEffect(() => {
    api('/v1/health').then(() => setApiStatus('online')).catch(() => setApiStatus('offline'))
  }, [])

  async function authenticate(register: boolean) {
    try {
      const result = await api(register ? '/v1/auth/register' : '/v1/auth/login', {
        method: 'POST', body: JSON.stringify({ email: authEmail, password: authPassword })
      })
      localStorage.setItem('globalnet-token', result.token)
      setToken(result.token)
      setAuthOpen(false)
      setNotice(register ? 'Account registered.' : 'Signed in.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Authentication failed')
    }
  }

  async function toggleSharing() {
    if (!token) {
      setAuthOpen(true)
      setNotice('Sign in before configuring sharing.')
      return
    }
    try {
      if (sharing) {
        setSharing(false)
        setProviderId('')
        setNotice('Sharing disabled locally. No forwarding session is active.')
        return
      }
      const provider = await api('/v1/providers', {
        method: 'POST', body: JSON.stringify({ available: true, maxKbps: 1000, dailyLimitMb: 1024, sessionLimitMinutes: 60 })
      }, token)
      setProviderId(provider.id)
      setSharing(true)
      setNotice('Provider availability registered. Internet forwarding is unsupported until gateway testing is complete.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not register provider')
    }
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Globe2 size={21} /></div><div><strong>GLOBALNET</strong><span>One World. One Network.</span></div></div>
        <nav>
          {navItems.map(([label, Icon]) => (
            <button key={label} className={active === label ? 'nav-item active' : 'nav-item'} onClick={() => setActive(label)}>
              <Icon size={17} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="demo-status"><span className={apiStatus === 'online' ? 'online' : ''} /> API {apiStatus}</div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div><p>Network overview</p><h1>{active}</h1></div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Search"><Search size={18} /></button>
            <div className="security-pill"><ShieldCheck size={15} /> Protected</div>
            <button className="profile-button" onClick={() => token ? setNotice('Signed in') : setAuthOpen(true)}>{token ? 'GN' : 'Sign in'}</button>
          </div>
        </header>

        {isDashboard ? (
          <div className="dashboard">
            <div className="status-grid">
              <StatCard label="Internet" value="Unverified" detail="Gateway check not implemented" icon={Wifi} />
              <StatCard label="Provider" value={sharing ? 'Available' : 'Standby'} detail="No forwarding session" icon={Router} />
              <StatCard label="Receiver" value={requested ? 'Pending API request' : 'Idle'} detail="Local coordination only" icon={Radio} />
              <StatCard label="Active sessions" value="0" detail="Real forwarding: unsupported" icon={Activity} />
            </div>

            <section className="network-panel">
              <div className="panel-heading"><div><span className="eyebrow">Architecture topology</span><h2>Global network map</h2></div><span className="demo-badge">UNTESTED</span></div>
              <div className="network-stage">
                <NetworkScene />
                <div className="stage-label provider">Provider</div>
                <div className="stage-label gateway">Gateway</div>
                <div className="stage-label relay">P2P / Relay</div>
                <div className="stage-label receiver">Receiver</div>
              </div>
            </section>

            <section className="bottom-grid">
              <article className="panel traffic-panel">
                <div className="panel-heading"><div><span className="eyebrow">Real-time</span><h2>Bandwidth monitor</h2></div></div>
                <div className="traffic-values"><div><span>Download</span><strong>-- <small>Mbps</small></strong></div><div><span>Upload</span><strong>-- <small>Mbps</small></strong></div></div>
                <div className="telemetry-empty">No verified telemetry</div>
              </article>

              <article className="panel control-panel">
                <div className="panel-heading"><div><span className="eyebrow">Consent controls</span><h2>Sharing status</h2></div></div>
                <button className={sharing ? 'share-toggle active' : 'share-toggle'} onClick={toggleSharing}>
                  <span className="toggle-track"><i /></span>
                  {sharing ? 'Sharing enabled' : 'Enable sharing'}
                </button>
                <button className="request-button" disabled={!sharing}>
                  {requested ? 'Request pending' : 'Forwarding not implemented'}
                </button>
                <p>{sharing ? 'Availability is persisted through the API. Forwarding is unsupported.' : 'Sign in and enable sharing to register real provider availability.'}</p>
              </article>
            </section>
          </div>
        ) : (
          <div className="empty-view">
            <div className="empty-icon"><Activity size={28} /></div>
            <h2>{active}</h2>
            <p>Authenticated API workspace ready. Real forwarding remains unsupported until gateway testing is complete.</p>
            {active === 'Share Internet' && <button className="request-button" onClick={toggleSharing}>{sharing ? 'Disable sharing' : 'Enable sharing'} <span>REAL API</span></button>}
            {active === 'Receive Internet' && <button className="request-button" onClick={() => setNotice(token ? 'Receiver discovery requires a local gateway implementation.' : 'Sign in first.')}>{requested ? 'Request state' : 'Discover providers'} <span>UNSUPPORTED</span></button>}
          </div>
        )}
      </section>
      {authOpen && (
        <div className="auth-backdrop" onMouseDown={() => setAuthOpen(false)}>
          <form className="auth-modal" onMouseDown={event => event.stopPropagation()} onSubmit={event => event.preventDefault()}>
            <span className="eyebrow">GLOBALNET account</span>
            <h2>Authentication</h2>
            <input type="email" placeholder="Email" value={authEmail} onChange={event => setAuthEmail(event.target.value)} />
            <input type="password" placeholder="Password (12+ characters)" value={authPassword} onChange={event => setAuthPassword(event.target.value)} />
            <div className="auth-actions">
              <button type="button" onClick={() => authenticate(false)}>Sign in</button>
              <button type="button" onClick={() => authenticate(true)}>Register</button>
            </div>
          </form>
        </div>
      )}
      {notice && <button className="notice" onClick={() => setNotice('')}>{notice}</button>}
    </main>
  )
}
