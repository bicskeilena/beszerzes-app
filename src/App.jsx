import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { SAMPLE_ITEMS } from './sampleItems'
import './App.css'

const STATUSES = ['rendelni kell', 'megrendelve', 'megérkezett']
const ICONS = ['🛒', '🚚', '✅']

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

function Quantity({ item, onSave }) {
  const [value, setValue] = useState(String(item.quantity))
  useEffect(() => { setValue(String(item.quantity)) }, [item.quantity])
  function commit() {
    const n = Math.floor(Number(value))
    if (!Number.isFinite(n) || n < 1) return setValue(String(item.quantity))
    if (n !== item.quantity) onSave(item.id, n)
    else setValue(String(item.quantity))
  }
  return (
    <span className="qty-edit">
      <input
        className="qty-input"
        type="number"
        min="1"
        step="1"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
        aria-label="Mennyiség"
      />
      <span className="unit">db</span>
    </span>
  )
}

function Responsible({ item, onSave }) {
  const [value, setValue] = useState(item.responsible || '')
  useEffect(() => { setValue(item.responsible || '') }, [item.responsible])
  function commit() {
    const v = value.trim()
    if (v !== (item.responsible || '')) onSave(item.id, v)
  }
  return (
    <input
      className="resp"
      list="people"
      placeholder="Felelős"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
      aria-label="Felelős"
    />
  )
}

function Card({ item, onMove, onDelete, onResponsible, onQuantity }) {
  const idx = STATUSES.indexOf(item.status)
  return (
    <div
      className="item"
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
    >
      <div className="item-top">
        <strong>{item.name}</strong>
        <Quantity item={item} onSave={onQuantity} />
      </div>
      <Responsible item={item} onSave={onResponsible} />
      <div className="item-actions">
        <button className="ghost danger" onClick={() => onDelete(item)} aria-label="Törlés" title="Törlés">🗑</button>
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
  const [responsible, setResponsible] = useState('')
  const [error, setError] = useState('')
  const [overCol, setOverCol] = useState(null)
  const [sort, setSort] = useState({ key: null, dir: 'asc' })
  const [view, setView] = useState(() => localStorage.getItem('view') || 'lista')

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
    const { error } = await supabase.from('items').insert({ name: name.trim(), quantity, responsible: responsible.trim() || null })
    if (error) return setError(error.message)
    setName('')
    setQuantity(1)
    setResponsible('')
    load()
  }

  async function addSamples() {
    setError('')
    const rows = SAMPLE_ITEMS.map(([name, quantity, status, responsible]) => ({ name, quantity, status, responsible }))
    const { error } = await supabase.from('items').insert(rows)
    if (error) setError(error.message)
    else load()
  }

  async function saveQuantity(id, quantity) {
    const prev = items
    setItems((list) => list.map((i) => (i.id === id ? { ...i, quantity } : i)))
    const { error } = await supabase.from('items').update({ quantity }).eq('id', id)
    if (error) {
      setError(error.message)
      setItems(prev)
    }
  }

  async function saveResponsible(id, value) {
    const prev = items
    setItems((list) => list.map((i) => (i.id === id ? { ...i, responsible: value || null } : i)))
    const { error } = await supabase.from('items').update({ responsible: value || null }).eq('id', id)
    if (error) {
      setError(error.message)
      setItems(prev)
    }
  }

  const people = [...new Set(items.map((i) => i.responsible).filter(Boolean))]

  async function deleteItem(item) {
    if (!window.confirm(`Biztosan törlöd: ${item.name}?`)) return
    setError('')
    const { error } = await supabase.from('items').delete().eq('id', item.id)
    if (error) setError(error.message)
    else setItems((list) => list.filter((i) => i.id !== item.id))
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

  function toggleSort(key) {
    setSort((s) => {
      if (s.key !== key) return { key, dir: 'asc' }
      if (s.dir === 'asc') return { key, dir: 'desc' }
      return { key: null, dir: 'asc' }
    })
  }

  const collator = new Intl.Collator('hu', { sensitivity: 'base', numeric: true })
  const sorted = sort.key
    ? [...items].sort((a, b) => {
        const av = a[sort.key]
        const bv = b[sort.key]
        const aEmpty = av == null || av === ''
        const bEmpty = bv == null || bv === ''
        if (aEmpty || bEmpty) return aEmpty === bEmpty ? 0 : aEmpty ? 1 : -1
        const c = sort.key === 'quantity' ? av - bv : collator.compare(String(av), String(bv))
        return sort.dir === 'asc' ? c : -c
      })
    : items

  function Th({ k, children }) {
    const active = sort.key === k
    return (
      <th aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
        <button type="button" className={active ? 'sortbtn active' : 'sortbtn'} onClick={() => toggleSort(k)}>
          {children} <span className="arrow">{active ? (sort.dir === 'asc' ? '▲' : '▼') : '↕'}</span>
        </button>
      </th>
    )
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
        <input className="resp-add" list="people" placeholder="Felelős (nem kötelező)" value={responsible} onChange={(e) => setResponsible(e.target.value)} />
        <button type="submit">+ Felvétel</button>
        <button type="button" className="ghost" onClick={addSamples}>🏭 Gyártó cég minta lista</button>
      </form>

      <datalist id="people">{people.map((p) => <option key={p} value={p} />)}</datalist>

      {error && <p className="error">{error}</p>}

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={view === 'kanban'} className={view === 'kanban' ? 'tab active' : 'tab'} onClick={() => changeView('kanban')}>▦ Kanban</button>
        <button role="tab" aria-selected={view === 'lista'} className={view === 'lista' ? 'tab active' : 'tab'} onClick={() => changeView('lista')}>☰ Lista</button>
      </div>

      {view === 'lista' && (
        <select
          className="sort-mobile"
          aria-label="Rendezés"
          value={sort.key ? `${sort.key}:${sort.dir}` : ''}
          onChange={(e) => {
            const [key, dir] = e.target.value.split(':')
            setSort(key ? { key, dir } : { key: null, dir: 'asc' })
          }}
        >
          <option value="">Rendezés: alapértelmezett</option>
          <option value="name:asc">Megnevezés A→Z</option>
          <option value="name:desc">Megnevezés Z→A</option>
          <option value="quantity:asc">Mennyiség növekvő</option>
          <option value="quantity:desc">Mennyiség csökkenő</option>
          <option value="responsible:asc">Felelős A→Z</option>
          <option value="responsible:desc">Felelős Z→A</option>
          <option value="status:asc">Állapot A→Z</option>
          <option value="status:desc">Állapot Z→A</option>
        </select>
      )}

      {view === 'lista' ? (
        <table className="card list">
          <thead><tr><Th k="name">Megnevezés</Th><Th k="quantity">Mennyiség</Th><Th k="responsible">Felelős</Th><Th k="status">Állapot</Th><th></th></tr></thead>
          <tbody>
            {sorted.map((i) => (
              <tr key={i.id}>
                <td className="c-name">{i.name}</td>
                <td className="c-qty"><Quantity item={i} onSave={saveQuantity} /></td>
                <td className="c-resp"><Responsible item={i} onSave={saveResponsible} /></td>
                <td className="c-status">
                  <select className={`status s${STATUSES.indexOf(i.status)}`} value={i.status} onChange={(e) => setStatus(i.id, e.target.value)}>
                    {STATUSES.map((st, k) => <option key={st} value={st}>{ICONS[k]} {st}</option>)}
                  </select>
                </td>
                <td className="del c-del"><button className="ghost danger" onClick={() => deleteItem(i)} aria-label="Törlés" title="Törlés">🗑</button></td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan="5" className="empty">Még nincs tétel.</td></tr>}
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
              {list.map((i) => <Card key={i.id} item={i} onMove={setStatus} onDelete={deleteItem} onResponsible={saveResponsible} onQuantity={saveQuantity} />)}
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
