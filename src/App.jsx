import { useEffect, useMemo, useState } from 'react'
import './App.css'
import menu from './data/menu.json'

function useCart() {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cart')||'[]') } catch { return [] }
  })
  useEffect(()=>{ localStorage.setItem('cart', JSON.stringify(items)) },[items])
  const add = (product) => setItems(prev => {
    const idx = prev.findIndex(p=>p.name===product.name)
    if(idx>=0){ const cp=[...prev]; cp[idx]={...cp[idx], qty:cp[idx].qty+1}; return cp }
    return [...prev, { name:product.name, price:product.price, qty:1 }]
  })
  const inc = (name)=> setItems(prev=>prev.map(i=>i.name===name?{...i,qty:i.qty+1}:i))
  const dec = (name)=> setItems(prev=>prev.map(i=>i.name===name?{...i,qty:Math.max(1,i.qty-1)}:i))
  const remove = (name)=> setItems(prev=>prev.filter(i=>i.name!==name))
  const clear = ()=> setItems([])
  const total = useMemo(()=> items.reduce((s,i)=>s+i.price*i.qty,0),[items])
  return {items, add, inc, dec, remove, clear, total}
}

const CATEGORIES = Array.from(new Set(menu.map(m=>m.category)))
const formatL = v => `L ${v.toFixed(2)}`

function App() {
  const [active, setActive] = useState(CATEGORIES[0])
  const [q, setQ] = useState('')
  const cart = useCart()
  const filtered = menu.filter(m=> (active? m.category===active : true) && (q? (m.name.toLowerCase().includes(q.toLowerCase())||m.description.toLowerCase().includes(q.toLowerCase())):true))

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="font-semibold text-xl tracking-wide">Delish Bakery</div>
          <div className="flex items-center gap-2">
            <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar..." className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400" />
            <button onClick={()=>document.getElementById('cart').showModal()} className="relative border border-gray-300 rounded-md px-3 py-1.5 text-sm">Carrito ({cart.items.reduce((s,i)=>s+i.qty,0)})</button>
          </div>
        </div>
      </header>

      {/* Hero + Info */}
      <section className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-3xl md:text-4xl font-semibold mb-2">Panadería saludable & bistró</h1>
        <p className="text-gray-600 mb-6">Sin azúcar • Opciones keto • Libre de gluten y lactosa</p>
        <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-700">
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="font-medium mb-1">Horarios</div>
            <div>Lun–Sáb: 7:00–19:00</div>
            <div>Dom: 8:00–16:00</div>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 md:col-span-2">
            <div className="font-medium mb-1">Dirección</div>
            <div>Tegucigalpa, Honduras (Delish Bakery & Bistro)</div>
          </div>
        </div>
      </section>

      {/* Categorías */}
      <nav className="max-w-5xl mx-auto px-4">
        <div className="flex flex-wrap gap-2 pb-4 border-b border-gray-200">
          {CATEGORIES.map(c=> (
            <button key={c} onClick={()=>setActive(c)} className={`px-3 py-1.5 rounded-md border text-sm ${active===c? 'bg-gray-900 text-white border-gray-900':'border-gray-300 hover:bg-gray-100'}`}>{c}</button>
          ))}
        </div>
      </nav>

      {/* Menú */}
      <main className="max-w-5xl mx-auto px-4 py-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(item => (
          <div key={item.name} className="border border-gray-200 rounded-lg p-4 flex flex-col">
            <div className="text-sm text-gray-500 mb-1">{item.category}</div>
            <div className="font-medium">{item.name}</div>
            <div className="text-sm text-gray-600 mt-1 flex-1">{item.description}</div>
            <div className="mt-3 flex items-center justify-between">
              <div className="font-semibold">{formatL(item.price||0)}</div>
              <button onClick={()=>cart.add(item)} className="px-3 py-1.5 text-sm rounded-md border border-gray-300 hover:bg-gray-100">Agregar</button>
            </div>
          </div>
        ))}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-6 text-center text-sm text-gray-500">© {new Date().getFullYear()} Delish Bakery</footer>

      {/* Cart dialog (sin redirección WhatsApp) */}
      <dialog id="cart" className="modal">
        <form method="dialog" className="modal-box w-11/12 max-w-2xl bg-white p-0 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
            <div className="font-medium">Carrito</div>
            <button className="border border-gray-300 rounded-md px-2 py-1 text-sm">Cerrar</button>
          </div>
          <div className="p-4 space-y-3">
            {cart.items.length===0 && <div className="text-sm text-gray-500">Tu carrito está vacío.</div>}
            {cart.items.map(it=> (
              <div key={it.name} className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
                <div>
                  <div className="font-medium">{it.name}</div>
                  <div className="text-sm text-gray-500">{formatL(it.price)}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={()=>cart.dec(it.name)} className="px-2 py-1 border border-gray-300 rounded">-</button>
                  <div className="w-8 text-center">{it.qty}</div>
                  <button type="button" onClick={()=>cart.inc(it.name)} className="px-2 py-1 border border-gray-300 rounded">+</button>
                  <button type="button" onClick={()=>cart.remove(it.name)} className="ml-2 text-sm text-gray-500 hover:text-red-600">Quitar</button>
                </div>
              </div>
            ))}
          </div>
          <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
            <div className="font-semibold">Subtotal: {formatL(cart.total)}</div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={()=>cart.clear()} className="px-3 py-1.5 text-sm border border-gray-300 rounded-md">Vaciar</button>
              <button type="button" className="px-3 py-1.5 text-sm bg-gray-900 text-white rounded-md" disabled>Continuar (próximo paso)</button>
            </div>
          </div>
        </form>
      </dialog>
    </div>
  )
}

export default App
