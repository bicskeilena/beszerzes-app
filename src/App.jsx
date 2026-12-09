import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './App.css'

const STATUSES = ['rendelni kell', 'megrendelve', 'megérkezett']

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
      <h1>Beszerzés</h1>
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

function Items({ session }) {
  const [items, setItems] = useState([])
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState('')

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

  async function setStatus(id, status) {
    const { error } = await supabase.from('items').update({ status }).eq('id', id)
    if (error) setError(error.message)
    else setItems((list) => list.map((i) => (i.id === id ? { ...i, status } : i)))
  }

  return (
    <div className="app">
      <header>
        <h1>Beszerzési tételek</h1>
        <span>{session.user.email} <button className="link" onClick={() => supabase.auth.signOut()}>Kilépés</button></span>
      </header>

      <form className="card add" onSubmit={addItem}>
        <input placeholder="Megnevezés" value={name} onChange={(e) => setName(e.target.value)} required />
        <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} required />
        <button type="submit">Felvétel</button>
      </form>

      {error && <p className="error">{error}</p>}

      <table className="card">
        <thead><tr><th>Megnevezés</th><th>Mennyiség</th><th>Állapot</th></tr></thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}>
              <td>{i.name}</td>
              <td>{i.quantity}</td>
              <td>
                <select className={`status s${STATUSES.indexOf(i.status)}`} value={i.status} onChange={(e) => setStatus(i.id, e.target.value)}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </td>
            </tr>
          ))}
          {items.length === 0 && <tr><td colSpan="3" className="empty">Még nincs tétel.</td></tr>}
        </tbody>
      </table>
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
