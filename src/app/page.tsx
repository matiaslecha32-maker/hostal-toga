'use client'

import { useState, useEffect } from 'react'

interface Message {
  id: number
  role: string
  content: string
  time: string
}

interface MenuItem {
  id?: string
  categoria: string
  nombre: string
  precio: number
  ingredientes: string
  alergenos: string
}

interface CartItem extends MenuItem {
  cantidad: number
}

const RESTAURANT_WHATSAPP = '+34626063608'
const RESTAURANT_PHONE = '964612548'
const ADMIN_PASSWORD = 'toga2024'

// Diseño moderno oscuro
const theme = {
  bg: '#0a0a0a',
  bgCard: '#141414',
  bgCardHover: '#1a1a1a',
  bgInput: '#1f1f1f',
  primary: '#f97316',
  primaryDark: '#ea580c',
  primaryLight: '#fb923c',
  secondary: '#22c55e',
  secondaryDark: '#16a34a',
  text: '#fafafa',
  textMuted: '#a1a1aa',
  textDim: '#71717a',
  border: '#27272a',
  borderLight: '#3f3f46',
  error: '#ef4444',
  success: '#22c55e',
}

const RESPONSES: Record<string, string> = {
  horario: `📅 **Horario de HOSTAL TOGA**

🔴 Lunes: Cerrado
🟢 Martes y Miércoles: 9:00 - 15:00
🟡 Jueves: 9:00 - 15:00 y 19:30 - 21:30
🟢 Viernes: 9:00 - 15:00 y 19:30 - 22:30
🟢 Sábado: 9:00 - 15:30 y 19:30 - 23:00
🟢 Domingo: 9:00 - 15:30 y 19:30 - 22:00

¿Te gustaría hacer una reserva?`,

  ubicacion: `📍 **Dónde estamos**

HOSTAL TOGA
Calle Mártires, 6
12213 Toga, Castellón

📱 WhatsApp: +34 626 063 608
📞 Teléfono: 964 612 548

¡Te esperamos!`,

  contacto: `📞 **Contacto**

📱 WhatsApp: +34 626 063 608
(Solo WhatsApp, no llamadas)

📞 Teléfono fijo: 964 612 548
(Para llamadas de voz)

📧 Email: hostaltoga@outlook.es`,

  hola: `¡Hola! 👋 Bienvenido a **HOSTAL TOGA**.

🍽️ Soy tu asistente virtual. Puedo ayudarte con:
• 📋 Ver el menú completo
• 📅 Hacer una reserva
• 🛒 Hacer un pedido para recoger
• 📍 Ubicación y horarios
• 📞 Información de contacto

¿En qué puedo ayudarte?`,
}

export default function Home() {
  const [mounted, setMounted] = useState(false)
  const [view, setView] = useState<'chat' | 'menu' | 'reserva' | 'pedido' | 'admin'>('chat')
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [menuData, setMenuData] = useState<MenuItem[]>([])
  const [menuLoading, setMenuLoading] = useState(true)
  const [categories, setCategories] = useState<string[]>([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [cart, setCart] = useState<CartItem[]>([])
  
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [fecha, setFecha] = useState('')
  const [hora, setHora] = useState('')
  const [personas, setPersonas] = useState('2')
  const [notas, setNotas] = useState('')
  
  const [pedidoNombre, setPedidoNombre] = useState('')
  const [pedidoTelefono, setPedidoTelefono] = useState('')
  const [pedidoHora, setPedidoHora] = useState('')
  const [pedidoNotas, setPedidoNotas] = useState('')

  const [adminPassword, setAdminPassword] = useState('')
  const [adminLoggedIn, setAdminLoggedIn] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')

  const loadMenu = async () => {
    try {
      setMenuLoading(true)
      const res = await fetch('/api/admin/menu')
      const data = await res.json()
      if (data.items && data.items.length > 0) {
        setMenuData(data.items)
        const cats = [...new Set(data.items.map((item: MenuItem) => item.categoria))]
        setCategories(cats)
        if (cats.length > 0) setSelectedCategory(cats[0])
      }
    } catch (error) {
      console.error('Error cargando menú:', error)
    } finally {
      setMenuLoading(false)
    }
  }

  useEffect(() => {
    setMounted(true)
    loadMenu()
    setMessages([{
      id: 1,
      role: 'assistant',
      content: RESPONSES.hola,
      time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    }])
    const params = new URLSearchParams(window.location.search)
    if (params.get('admin') === 'true') setView('admin')
  }, [])

  const getTime = () => new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })

  const sendMessage = async (text?: string) => {
    const messageText = text || inputMessage
    if (!messageText.trim() || isLoading) return

    setMessages(prev => [...prev, { id: Date.now(), role: 'user', content: messageText, time: getTime() }])
    setInputMessage('')
    setIsLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: messageText })
      })
      const data = await res.json()
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        role: 'assistant', 
        content: data.message || 'Lo siento, no pude procesar tu mensaje.', 
        time: getTime() 
      }])
    } catch (error) {
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        role: 'assistant', 
        content: 'Error de conexión. WhatsApp: +34 626 063 608', 
        time: getTime() 
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.nombre === item.nombre)
      if (existing) {
        return prev.map(i => i.nombre === item.nombre ? { ...i, cantidad: i.cantidad + 1 } : i)
      }
      return [...prev, { ...item, cantidad: 1 }]
    })
  }

  const removeFromCart = (nombre: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.nombre === nombre)
      if (existing && existing.cantidad > 1) {
        return prev.map(i => i.nombre === nombre ? { ...i, cantidad: i.cantidad - 1 } : i)
      }
      return prev.filter(i => i.nombre !== nombre)
    })
  }

  const cartTotal = cart.reduce((sum, item) => sum + item.precio * item.cantidad, 0)

  const openWhatsApp = (message?: string) => {
    const phone = RESTAURANT_WHATSAPP.replace(/\+/g, '')
    window.open(`https://wa.me/${phone}${message ? `?text=${encodeURIComponent(message)}` : ''}`, '_blank')
  }

  const submitReserva = () => {
    let fechaFormateada = 'No especificada'
    if (fecha) {
      const partes = fecha.split('-')
      if (partes.length === 3) fechaFormateada = `${partes[2]}/${partes[1]}/${partes[0]}`
      else fechaFormateada = fecha
    }
    const horaFormateada = hora || 'No especificada'
    const mensaje = `🆕 NUEVA RESERVA - HOSTAL TOGA

📅 Fecha: ${fechaFormateada}
⏰ Hora: ${horaFormateada}
👤 Nombre: ${nombre || 'No especificado'}
📱 Teléfono: ${telefono || 'No especificado'}
👥 Personas: ${personas || '2'}
📝 Notas: ${notas || 'Ninguna'}`

    const phone = RESTAURANT_WHATSAPP.replace(/\+/g, '')
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(mensaje)}`, '_blank')
    
    if (nombre && telefono && fecha && hora) {
      fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, telefono, fecha, hora, personas, notas })
      }).catch(e => console.error('Error:', e))
    }
    
    setMessages(prev => [...prev, {
      id: Date.now(),
      role: 'assistant',
      content: `✅ **Reserva enviada**\n\n📅 ${fechaFormateada} a las ${horaFormateada}\n👥 ${personas} persona(s)\n\nTe esperamos!`,
      time: getTime()
    }])
    setNombre(''); setTelefono(''); setFecha(''); setHora(''); setPersonas('2'); setNotas('')
    setView('chat')
  }

  const submitPedido = () => {
    const itemsTexto = cart.map(i => `• ${i.nombre} x${i.cantidad} = ${(i.precio * i.cantidad).toFixed(2)}€`).join('\n')
    const horaFormateada = pedidoHora || 'No especificada'
    const mensaje = `🆕 NUEVO PEDIDO - HOSTAL TOGA

👤 Nombre: ${pedidoNombre || 'No especificado'}
📱 Teléfono: ${pedidoTelefono || 'No especificado'}
⏰ Recogida: ${horaFormateada}

🛒 Pedido:
${itemsTexto}

💰 Total: ${cartTotal.toFixed(2)}€
📝 Notas: ${pedidoNotas || 'Ninguna'}`

    const phone = RESTAURANT_WHATSAPP.replace(/\+/g, '')
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(mensaje)}`, '_blank')
    
    if (pedidoNombre && pedidoTelefono && pedidoHora) {
      fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: pedidoNombre, telefono: pedidoTelefono, horaRecogida: pedidoHora, notas: pedidoNotas, items: cart, total: cartTotal })
      }).catch(e => console.error('Error:', e))
    }
    
    setMessages(prev => [...prev, {
      id: Date.now(),
      role: 'assistant',
      content: `✅ **Pedido enviado**\n\n💰 Total: ${cartTotal.toFixed(2)}€\n⏰ Recogida: ${horaFormateada}`,
      time: getTime()
    }])
    setCart([]); setPedidoNombre(''); setPedidoTelefono(''); setPedidoHora(''); setPedidoNotas('')
    setView('chat')
  }

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true); setUploadMessage('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('password', adminPassword)
      const res = await fetch('/api/admin/menu', { method: 'POST', body: formData })
      const data = await res.json()
      if (res.ok) {
        setUploadMessage(`✅ ${data.message}`)
        await loadMenu()
      } else {
        setUploadMessage(`❌ ${data.error || 'Error al subir'}`)
      }
    } catch (error) {
      setUploadMessage('❌ Error de conexión')
    } finally {
      setUploading(false)
    }
  }

  const handleAdminLogin = () => {
    if (adminPassword === ADMIN_PASSWORD) setAdminLoggedIn(true)
    else alert('Contraseña incorrecta')
  }

  const getMenuByCategory = (cat: string) => menuData.filter(item => item.categoria.toLowerCase() === cat.toLowerCase())

  const getCategoryIcon = (cat: string) => {
    const lower = cat.toLowerCase()
    if (lower.includes('hamburguesa')) return '🍔'
    if (lower.includes('bocadillo')) return '🥪'
    if (lower.includes('pizza')) return '🍕'
    if (lower.includes('ensalada')) return '🥗'
    if (lower.includes('tapa')) return '🥘'
    if (lower.includes('postre')) return '🍰'
    if (lower.includes('wrap')) return '🌯'
    if (lower.includes('costilla')) return '🍖'
    if (lower.includes('combina')) return '🍽️'
    return '📋'
  }

  if (!mounted) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.bg }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 16, animation: 'pulse 1.5s infinite' }}>🍽️</div>
          <p style={{ color: theme.textMuted, fontFamily: 'system-ui' }}>HOSTAL TOGA</p>
        </div>
      </div>
    )
  }

  // VISTA ADMIN
  if (view === 'admin') {
    return (
      <div style={{ minHeight: '100vh', maxWidth: 500, margin: '0 auto', backgroundColor: theme.bg, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <div style={{ background: theme.bgCard, color: theme.text, padding: 20, borderBottom: `1px solid ${theme.border}`, display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => setView('chat')} style={{ background: 'none', border: 'none', color: theme.textMuted, fontSize: 24, cursor: 'pointer' }}>←</button>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>Administración</h1>
        </div>

        <div style={{ padding: 24 }}>
          {!adminLoggedIn ? (
            <div style={{ backgroundColor: theme.bgCard, padding: 32, borderRadius: 16, border: `1px solid ${theme.border}` }}>
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🔐</div>
                <h2 style={{ margin: 0, color: theme.text, fontSize: 20, fontWeight: 600 }}>Acceso Admin</h2>
              </div>
              <input
                type="password"
                value={adminPassword}
                onChange={e => setAdminPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAdminLogin()}
                placeholder="Contraseña"
                style={{ width: '100%', padding: 14, background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 10, fontSize: 16, color: theme.text, boxSizing: 'border-box', marginBottom: 12 }}
              />
              <button onClick={handleAdminLogin} style={{ width: '100%', padding: 14, backgroundColor: theme.primary, color: theme.text, border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 600, fontSize: 16 }}>
                Acceder
              </button>
            </div>
          ) : (
            <div>
              <div style={{ backgroundColor: theme.bgCard, padding: 20, borderRadius: 12, border: `1px solid ${theme.border}`, marginBottom: 20 }}>
                <h3 style={{ margin: '0 0 12px 0', color: theme.text, fontSize: 14, fontWeight: 500, textTransform: 'uppercase', letterSpacing: 1 }}>Estado</h3>
                <p style={{ margin: 0, color: theme.textMuted, fontSize: 14 }}>
                  ✅ {menuData.length} productos • {categories.length} categorías
                </p>
              </div>

              <div style={{ backgroundColor: theme.bgCard, padding: 24, borderRadius: 12, border: `1px solid ${theme.border}`, marginBottom: 20 }}>
                <h3 style={{ margin: '0 0 16px 0', color: theme.text, fontSize: 16, fontWeight: 600 }}>Actualizar menú</h3>
                <label style={{ display: 'block', padding: 24, border: `2px dashed ${theme.borderLight}`, borderRadius: 12, textAlign: 'center', cursor: 'pointer' }}>
                  <input type="file" accept=".xlsx,.xls" onChange={handleExcelUpload} disabled={uploading} style={{ display: 'none' }} />
                  {uploading ? <span style={{ color: theme.textMuted }}>⏳ Procesando...</span> : <span style={{ color: theme.primary }}>📁 Seleccionar Excel</span>}
                </label>
                {uploadMessage && <div style={{ marginTop: 12, padding: 12, borderRadius: 8, color: uploadMessage.includes('✅') ? theme.success : theme.error, fontSize: 14 }}>{uploadMessage}</div>}
              </div>

              <div style={{ padding: 16, backgroundColor: theme.bgCard, borderRadius: 12, border: `1px solid ${theme.border}` }}>
                <p style={{ margin: 0, color: theme.textDim, fontSize: 13 }}>
                  Columnas: categoria, nombre, precio, ingredientes, alergenos
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  // VISTA MENÚ
  if (view === 'menu') {
    return (
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', maxWidth: 480, margin: '0 auto', backgroundColor: theme.bg, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <header style={{ background: theme.bgCard, padding: '16px 20px', borderBottom: `1px solid ${theme.border}`, display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => setView('chat')} style={{ background: 'none', border: 'none', color: theme.textMuted, fontSize: 20, cursor: 'pointer' }}>←</button>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: theme.text }}>Menú</h1>
        </header>
        
        {menuLoading ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ color: theme.textMuted }}>Cargando...</p>
          </div>
        ) : (
          <>
            <div style={{ padding: '12px 16px', overflowX: 'auto', display: 'flex', gap: 8, borderBottom: `1px solid ${theme.border}` }}>
              {categories.map(cat => (
                <button key={cat} onClick={() => setSelectedCategory(cat)} style={{
                  padding: '10px 16px', fontSize: 13, border: 'none', borderRadius: 20,
                  background: selectedCategory === cat ? theme.primary : theme.bgCard,
                  color: selectedCategory === cat ? theme.text : theme.textMuted,
                  cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: 500,
                  transition: 'all 0.2s'
                }}>{getCategoryIcon(cat)} {cat}</button>
              ))}
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
              {getMenuByCategory(selectedCategory).map((item, idx) => (
                <div key={idx} style={{ backgroundColor: theme.bgCard, padding: 16, borderRadius: 12, marginBottom: 10, border: `1px solid ${theme.border}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, color: theme.text, fontSize: 15, marginBottom: 4 }}>{item.nombre}</div>
                      <div style={{ fontSize: 12, color: theme.textDim, lineHeight: 1.4 }}>{item.ingredientes}</div>
                    </div>
                    <div style={{ fontWeight: 700, color: theme.primary, fontSize: 16, marginLeft: 16 }}>{item.precio.toFixed(2)}€</div>
                  </div>
                  {item.alergenos !== 'Ninguno' && (
                    <div style={{ marginTop: 8, fontSize: 11, color: theme.textDim }}>⚠️ {item.alergenos}</div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        <div style={{ padding: 16, borderTop: `1px solid ${theme.border}` }}>
          <button onClick={() => setView('chat')} style={{ width: '100%', padding: 14, backgroundColor: theme.bgCard, color: theme.text, border: `1px solid ${theme.border}`, borderRadius: 10, cursor: 'pointer', fontWeight: 500, fontSize: 15 }}>
            Volver
          </button>
        </div>
      </div>
    )
  }

  // VISTA RESERVA
  if (view === 'reserva') {
    return (
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', maxWidth: 480, margin: '0 auto', backgroundColor: theme.bg, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <header style={{ background: theme.bgCard, padding: '16px 20px', borderBottom: `1px solid ${theme.border}`, display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => setView('chat')} style={{ background: 'none', border: 'none', color: theme.textMuted, fontSize: 20, cursor: 'pointer' }}>←</button>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: theme.text }}>Reservar mesa</h1>
        </header>

        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 500, color: theme.text, fontSize: 14 }}>Nombre</label>
              <input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Tu nombre" style={{ width: '100%', padding: 14, background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 10, fontSize: 16, color: theme.text, boxSizing: 'border-box' }} />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 500, color: theme.text, fontSize: 14 }}>Teléfono</label>
              <input value={telefono} onChange={e => setTelefono(e.target.value)} placeholder="Ej: 626123456" style={{ width: '100%', padding: 14, background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 10, fontSize: 16, color: theme.text, boxSizing: 'border-box' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 500, color: theme.text, fontSize: 14 }}>Fecha</label>
                <input value={fecha} onChange={e => setFecha(e.target.value)} type="date" style={{ width: '100%', padding: 14, background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 10, fontSize: 16, color: theme.text, boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 500, color: theme.text, fontSize: 14 }}>Hora</label>
                <select value={hora} onChange={e => setHora(e.target.value)} style={{ width: '100%', padding: 14, background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 10, fontSize: 16, color: theme.text, boxSizing: 'border-box' }}>
                  <option value="">Seleccionar</option>
                  {['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','13:00','13:30','14:00','14:30','15:00','19:30','20:00','20:30','21:00','21:30','22:00','22:30'].map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 500, color: theme.text, fontSize: 14 }}>Personas</label>
              <select value={personas} onChange={e => setPersonas(e.target.value)} style={{ width: '100%', padding: 14, background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 10, fontSize: 16, color: theme.text, boxSizing: 'border-box' }}>
                {[1,2,3,4,5,6,7,8,9,10,11,12].map(n => <option key={n} value={n}>{n} {n === 1 ? 'persona' : 'personas'}</option>)}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 500, color: theme.text, fontSize: 14 }}>Notas <span style={{ color: theme.textDim, fontWeight: 400 }}>(opcional)</span></label>
              <input value={notas} onChange={e => setNotas(e.target.value)} placeholder="Alergias, ocasiones especiales..." style={{ width: '100%', padding: 14, background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 10, fontSize: 16, color: theme.text, boxSizing: 'border-box' }} />
            </div>
          </div>
        </div>

        <div style={{ padding: 16, borderTop: `1px solid ${theme.border}` }}>
          <button onClick={submitReserva} style={{ width: '100%', padding: 16, backgroundColor: theme.primary, color: theme.text, border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 600, fontSize: 16 }}>
            Confirmar reserva
          </button>
        </div>
      </div>
    )
  }

  // VISTA PEDIDO
  if (view === 'pedido') {
    return (
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', maxWidth: 480, margin: '0 auto', backgroundColor: theme.bg, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <header style={{ background: theme.bgCard, padding: '16px 20px', borderBottom: `1px solid ${theme.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button onClick={() => setView('chat')} style={{ background: 'none', border: 'none', color: theme.textMuted, fontSize: 20, cursor: 'pointer' }}>←</button>
            <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: theme.text }}>Pedido</h1>
          </div>
          {cart.length > 0 && (
            <span style={{ backgroundColor: theme.secondary, color: theme.text, padding: '6px 12px', borderRadius: 20, fontWeight: 600, fontSize: 14 }}>{cartTotal.toFixed(2)}€</span>
          )}
        </header>

        {menuLoading ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ color: theme.textMuted }}>Cargando...</p>
          </div>
        ) : (
          <>
            <div style={{ padding: '12px 16px', overflowX: 'auto', display: 'flex', gap: 8, borderBottom: `1px solid ${theme.border}` }}>
              {categories.map(cat => (
                <button key={cat} onClick={() => setSelectedCategory(cat)} style={{
                  padding: '8px 14px', fontSize: 12, border: 'none', borderRadius: 16,
                  background: selectedCategory === cat ? theme.secondary : theme.bgCard,
                  color: selectedCategory === cat ? theme.text : theme.textMuted,
                  cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: 500
                }}>{getCategoryIcon(cat)} {cat.split(' ')[0]}</button>
              ))}
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
              {getMenuByCategory(selectedCategory).map((item, idx) => {
                const inCart = cart.find(i => i.nombre === item.nombre)
                return (
                  <div key={idx} style={{ backgroundColor: theme.bgCard, padding: 12, borderRadius: 10, marginBottom: 8, border: `1px solid ${theme.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500, color: theme.text, fontSize: 14 }}>{item.nombre}</div>
                      <div style={{ fontWeight: 600, color: theme.secondary, fontSize: 14, marginTop: 2 }}>{item.precio.toFixed(2)}€</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {inCart && <span style={{ color: theme.text, fontSize: 14, fontWeight: 600, minWidth: 20, textAlign: 'center' }}>{inCart.cantidad}</span>}
                      <button onClick={() => addToCart(item)} style={{ width: 32, height: 32, borderRadius: '50%', border: `1px solid ${theme.secondary}`, backgroundColor: 'transparent', color: theme.secondary, cursor: 'pointer', fontWeight: 600, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                      {inCart && <button onClick={() => removeFromCart(item.nombre)} style={{ width: 32, height: 32, borderRadius: '50%', border: `1px solid ${theme.error}`, backgroundColor: 'transparent', color: theme.error, cursor: 'pointer', fontWeight: 600, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {cart.length > 0 && (
          <div style={{ padding: 16, borderTop: `1px solid ${theme.border}`, backgroundColor: theme.bgCard }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
              <input value={pedidoNombre} onChange={e => setPedidoNombre(e.target.value)} placeholder="Nombre *" style={{ width: '100%', padding: 12, background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 8, fontSize: 14, color: theme.text, boxSizing: 'border-box' }} />
              <input value={pedidoTelefono} onChange={e => setPedidoTelefono(e.target.value)} placeholder="Teléfono *" style={{ width: '100%', padding: 12, background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 8, fontSize: 14, color: theme.text, boxSizing: 'border-box' }} />
            </div>
            <select value={pedidoHora} onChange={e => setPedidoHora(e.target.value)} style={{ width: '100%', padding: 12, background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 8, fontSize: 14, color: theme.text, boxSizing: 'border-box', marginBottom: 8 }}>
              <option value="">Hora de recogida *</option>
              {['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','13:00','13:30','14:00','14:30','15:00','19:30','20:00','20:30','21:00','21:30','22:00','22:30'].map(h => <option key={h} value={h}>{h}</option>)}
            </select>
            <input value={pedidoNotas} onChange={e => setPedidoNotas(e.target.value)} placeholder="Notas (sin cebolla, poco hecha...)" style={{ width: '100%', padding: 12, background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 8, fontSize: 14, color: theme.text, boxSizing: 'border-box', marginBottom: 12 }} />
            <button onClick={submitPedido} style={{ width: '100%', padding: 14, backgroundColor: theme.secondary, color: theme.text, border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 600, fontSize: 15 }}>
              Enviar pedido • {cartTotal.toFixed(2)}€
            </button>
          </div>
        )}
      </div>
    )
  }

  // VISTA CHAT (principal)
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', maxWidth: 480, margin: '0 auto', backgroundColor: theme.bg, fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif' }}>
      
      {/* Header */}
      <header style={{ background: theme.bgCard, padding: '20px', borderBottom: `1px solid ${theme.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDark})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🍽️</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: theme.text }}>HOSTAL TOGA</h1>
            <p style={{ margin: 0, fontSize: 13, color: theme.textMuted }}>Tu asistente virtual</p>
          </div>
        </div>
      </header>

      {/* Quick Actions */}
      <div style={{ padding: '12px 16px', display: 'flex', gap: 8, overflowX: 'auto', borderBottom: `1px solid ${theme.border}` }}>
        <button onClick={() => setView('reserva')} style={{ padding: '10px 16px', fontSize: 13, border: `1px solid ${theme.border}`, borderRadius: 20, backgroundColor: theme.bgCard, color: theme.text, cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: 500 }}>📅 Reservar</button>
        <button onClick={() => setView('pedido')} style={{ padding: '10px 16px', fontSize: 13, border: 'none', borderRadius: 20, backgroundColor: theme.secondary, color: theme.text, cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: 500 }}>🛒 Pedir</button>
        <button onClick={() => setView('menu')} style={{ padding: '10px 16px', fontSize: 13, border: `1px solid ${theme.border}`, borderRadius: 20, backgroundColor: theme.bgCard, color: theme.text, cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: 500 }}>📋 Menú</button>
        <button onClick={() => sendMessage('¿Cuál es el horario?')} style={{ padding: '10px 16px', fontSize: 13, border: `1px solid ${theme.border}`, borderRadius: 20, backgroundColor: theme.bgCard, color: theme.text, cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: 500 }}>🕐 Horario</button>
        <button onClick={() => openWhatsApp('Hola, quiero hacer una consulta')} style={{ padding: '10px 16px', fontSize: 13, border: `1px solid ${theme.border}`, borderRadius: 20, backgroundColor: theme.bgCard, color: theme.text, cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: 500 }}>💬 WhatsApp</button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
        {messages.map((msg) => (
          <div key={msg.id} style={{ marginBottom: 16, display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{
              maxWidth: '85%', padding: '12px 16px', borderRadius: 16,
              backgroundColor: msg.role === 'user' ? theme.primary : theme.bgCard,
              color: msg.role === 'user' ? theme.text : theme.text,
              border: msg.role === 'user' ? 'none' : `1px solid ${theme.border}`,
              fontSize: 15, lineHeight: 1.5, whiteSpace: 'pre-wrap'
            }}>
              {msg.content.split('**').map((part, i) => i % 2 === 1 ? <strong key={i}>{part}</strong> : part)}
            </div>
            <span style={{ fontSize: 11, color: theme.textDim, marginTop: 4, padding: '0 4px' }}>{msg.time}</span>
          </div>
        ))}
        {isLoading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{ padding: '12px 16px', borderRadius: 16, backgroundColor: theme.bgCard, border: `1px solid ${theme.border}` }}>
              <span style={{ color: theme.textMuted }}>Escribiendo...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ padding: 16, borderTop: `1px solid ${theme.border}`, backgroundColor: theme.bgCard }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            style={{ flex: 1, padding: 14, background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 12, fontSize: 15, color: theme.text, outline: 'none' }}
            value={inputMessage} onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()} placeholder="Escribe tu mensaje..." disabled={isLoading}
          />
          <button onClick={() => sendMessage()} disabled={!inputMessage.trim() || isLoading} style={{
            padding: '14px 20px', backgroundColor: inputMessage.trim() && !isLoading ? theme.primary : theme.border,
            color: theme.text, border: 'none', borderRadius: 12, cursor: 'pointer', fontWeight: 600, fontSize: 15
          }}>→</button>
        </div>
      </div>
    </div>
  )
}
