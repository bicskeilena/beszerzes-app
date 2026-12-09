import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './App.css'

const STATUSES = ['rendelni kell', 'megrendelve', 'megérkezett']
const ICONS = ['🛒', '🚚', '✅']
const SAMPLE_NAMES = ['Szög (50 mm)', 'Csavarhúzó készlet', 'A4 papír', 'Tűzőgép', 'Kávé (1 kg)', 'Monitor állvány', 'Tintapatron', 'Nyomtatópapír', 'Ragasztószalag', 'Whiteboard marker', 'Egér', 'Szemetes', 'Hosszabbító', 'Jegyzettömb']

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState('login')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    setInfo('')
    const fn = mode === 'login' ? supabase.auth.signInWithPassword : supabase.auth.signUp
    const { data, error } = await fn.call(supabase.auth, { email, password })
    if (error) setError(error.message)
    else if (mode === 'signup' && !data.session) setInfo('Regisztráció kész. Erősítsd meg az emailedet, utána jelentkezz be.')
  }

  return (
    <form className="card login" onSubmit={submit}>
      <div className="logo">📦</div>
      <h1>Beszerzés</h1>
      <p className="sub">{mode === 'login' ? 'Jelentkezz be a tételeid kezeléséhez' : 'Hozd létre a fiókodat'}</p>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Jelszó (min. 6 karakter)" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
      <button type="submit">{mode === 'login' ? 'Belépés' : 'Regisztráció'}</button>
      {error && <p className="error">{error}</p>}
      {info && <p className="info">{info}</p>}
      <button type="button" className="link" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
        {mode === 'login' ? 'Nincs fiókod? Regisztráció' : 'Van fiókod? Belépés'}
      </button>
    </form>
  )
}

function Card({ item, onMove }) {
  const idx = STATUSES.indexOf(item.status)
  return (
    <div
      className="item"
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
    >
      <div className="item-top">
        <strong>{item.name}</strong>
        <span className="qty">{item.quantity} db</span>
      </div>
      <div className="item-actions">
        <button className="ghost" disabled={idx === 0} onClick={() => onMove(item.id, STATUSES[idx - 1])} aria-label="Vissza">←</button>
        <button className="ghost" disabled={idx === STATUSES.length - 1} onClick={() => onMove(item.id, STATUSES[idx + 1])} aria-label="Tovább">→</button>
      </div>
    </div>
  )
}

function Items({ session }) {
  const [items, setItems] = useState([])
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState('')
  const [overCol, setOverCol] = useState(null)
  const [view, setView] = useState(() => localStorage.getItem('view') || 'kanban')

  function changeView(v) {
    setView(v)
    localStorage.setItem('view', v)
  }

  async function load() {
    const { data, error } = await supabase.from('items').select('*').order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setItems(data)
  }

  useEffect(() => { load() }, [])

  async function addItem(e) {
    e.preventDefault()
    setError('')
    const { error } = await supabase.from('items').insert({ name: name.trim(), quantity })
    if (error) return setError(error.message)
    setName('')
    setQuantity(1)
    load()
  }

  async function addSamples() {
    setError('')
    const pick = [...SAMPLE_NAMES].sort(() => Math.random() - 0.5).slice(0, 6)
    const rows = pick.map((n) => ({
      name: n,
      quantity: 1 + Math.floor(Math.random() * 20),
      status: STATUSES[Math.floor(Math.random() * 3)],
    }))
    const { error } = await supabase.from('items').insert(rows)
    if (error) setError(error.message)
    else load()
  }

  async function setStatus(id, status) {
    const prev = items
    setItems((list) => list.map((i) => (i.id === id ? { ...i, status } : i)))
    const { error } = await supabase.from('items').update({ status }).eq('id', id)
    if (error) {
      setError(error.message)
      setItems(prev)
    }
  }

  function onDrop(e, status) {
    e.preventDefault()
    setOverCol(null)
    const id = e.dataTransfer.getData('text/plain')
    const item = items.find((i) => i.id === id)
    if (item && item.status !== status) setStatus(id, status)
  }

  return (
    <div className="app">
      <header>
        <h1>📦 Beszerzési tételek</h1>
        <span>{session.user.email} <button className="link" onClick={() => supabase.auth.signOut()}>Kilépés</button></span>
      </header>

      <form className="card add" onSubmit={addItem}>
        <input placeholder="Mit kell beszerezni?" value={name} onChange={(e) => setName(e.target.value)} required />
        <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} required aria-label="Mennyiség" />
        <button type="submit">+ Felvétel</button>
        <button type="button" className="ghost" onClick={addSamples}>🎲 Minta tételek</button>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={view === 'kanban'} className={view === 'kanban' ? 'tab active' : 'tab'} onClick={() => changeView('kanban')}>▦ Kanban</button>
        <button role="tab" aria-selected={view === 'lista'} className={view === 'lista' ? 'tab active' : 'tab'} onClick={() => changeView('lista')}>☰ Lista</button>
      </div>

      {view === 'lista' ? (
        <table className="card list">
          <thead><tr><th>Megnevezés</th><th>Mennyiség</th><th>Állapot</th></tr></thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td>{i.name}</td>
                <td>{i.quantity} db</td>
                <td>
                  <select className={`status s${STATUSES.indexOf(i.status)}`} value={i.status} onChange={(e) => setStatus(i.id, e.target.value)}>
                    {STATUSES.map((st, k) => <option key={st} value={st}>{ICONS[k]} {st}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan="3" className="empty">Még nincs tétel.</td></tr>}
          </tbody>
        </table>
      ) : (
      <div className="board">
        {STATUSES.map((status, col) => {
          const list = items.filter((i) => i.status === status)
          return (
            <section
              key={status}
              className={`column c${col}${overCol === status ? ' over' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setOverCol(status) }}
              onDragLeave={() => setOverCol(null)}
              onDrop={(e) => onDrop(e, status)}
            >
              <h2>{ICONS[col]} {status} <span className="count">{list.length}</span></h2>
              {list.map((i) => <Card key={i.id} item={i} onMove={setStatus} />)}
              {list.length === 0 && <p className="empty">Nincs tétel</p>}
            </section>
          )
        })}
      </div>
      )}
    </div>
  )
}

export default function App() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  if (session === undefined) return null
  return session ? <Items session={session} /> : <Login />
}
