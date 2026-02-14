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

const RESPONSES: Record<string, string> = {
  horario: `📅 **Horario de HOSTAL TOGA:**

🔴 Lunes: Cerrado
🟢 Martes y Miércoles: 9:00 - 15:00
🟡 Jueves: 9:00 - 15:00 y 19:30 - 21:30
🟢 Viernes: 9:00 - 15:00 y 19:30 - 22:30
🟢 Sábado: 9:00 - 15:30 y 19:30 - 23:00
🟢 Domingo: 9:00 - 15:30 y 19:30 - 22:00

¿Te gustaría hacer una reserva? 💬`,

  ubicacion: `📍 **Dónde estamos:**

HOSTAL TOGA
Calle Mártires, 6
12213 Toga, Castellón

📱 WhatsApp: +34 626 063 608
📞 Teléfono: 964 612 548

¡Te esperamos! 🍽️`,

  contacto: `📞 **Contacto:**

📱 WhatsApp: +34 626 063 608
(Solo WhatsApp, no llamadas)

📞 Teléfono fijo: 964 612 548
(Para llamadas de voz)

📧 Email: hostaltoga@outlook.es

¿En qué podemos ayudarte?`,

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
  
  // Formularios reserva
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [fecha, setFecha] = useState('')
  const [hora, setHora] = useState('')
  const [personas, setPersonas] = useState('2')
  const [notas, setNotas] = useState('')
  
  // Formulario pedido
  const [pedidoNombre, setPedidoNombre] = useState('')
  const [pedidoTelefono, setPedidoTelefono] = useState('')
  const [pedidoHora, setPedidoHora] = useState('')
  const [pedidoNotas, setPedidoNotas] = useState('')

  // Admin
  const [adminPassword, setAdminPassword] = useState('')
  const [adminLoggedIn, setAdminLoggedIn] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')

  // Cargar menú desde la API
  const loadMenu = async () => {
    try {
      setMenuLoading(true)
      const res = await fetch('/api/admin/menu')
      const data = await res.json()
      
      if (data.items && data.items.length > 0) {
        setMenuData(data.items)
        const cats = [...new Set(data.items.map((item: MenuItem) => item.categoria))]
        setCategories(cats)
        if (cats.length > 0) {
          setSelectedCategory(cats[0])
        }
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

    // Verificar si viene con parámetro admin
    const params = new URLSearchParams(window.location.search)
    if (params.get('admin') === 'true') {
      setView('admin')
    }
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
        content: data.message || 'Lo siento, no pude procesar tu mensaje. ¿Puedes reformularlo?', 
        time: getTime() 
      }])
    } catch (error) {
      console.error('Error:', error)
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        role: 'assistant', 
        content: 'Lo siento, ha ocurrido un error. Contáctanos por WhatsApp al +34 626 063 608 o llámanos al 964 612 548.', 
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
      if (partes.length === 3) {
        fechaFormateada = `${partes[2]}/${partes[1]}/${partes[0]}`
      } else {
        fechaFormateada = fecha
      }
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
      content: `✅ **¡Reserva enviada!**\n\n📅 ${fechaFormateada} a las ${horaFormateada}\n👥 ${personas} persona(s)\n\nSe ha abierto WhatsApp para completar la reserva. ¡Te esperamos!`,
      time: getTime()
    }])
    
    setNombre('')
    setTelefono('')
    setFecha('')
    setHora('')
    setPersonas('2')
    setNotas('')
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
      content: `✅ **¡Pedido enviado!**\n\n💰 Total: ${cartTotal.toFixed(2)}€\n⏰ Recogida: ${horaFormateada}\n\nSe ha abierto WhatsApp para completar el pedido.`,
      time: getTime()
    }])
    setCart([])
    setPedidoNombre('')
    setPedidoTelefono('')
    setPedidoHora('')
    setPedidoNotas('')
    setView('chat')
  }

  // Función para subir Excel
  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadMessage('')

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('password', adminPassword)

      const res = await fetch('/api/admin/menu', {
        method: 'POST',
        body: formData
      })

      const data = await res.json()

      if (res.ok) {
        setUploadMessage(`✅ ${data.message}`)
        // Recargar menú
        await loadMenu()
      } else {
        setUploadMessage(`❌ ${data.error || 'Error al subir archivo'}`)
      }
    } catch (error) {
      setUploadMessage('❌ Error de conexión')
    } finally {
      setUploading(false)
    }
  }

  // Función login admin
  const handleAdminLogin = () => {
    if (adminPassword === ADMIN_PASSWORD) {
      setAdminLoggedIn(true)
    } else {
      alert('Contraseña incorrecta')
    }
  }

  // Obtener items por categoría
  const getMenuByCategory = (cat: string) => {
    return menuData.filter(item => item.categoria.toLowerCase() === cat.toLowerCase())
  }

  // Icono para categoría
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
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fffbeb' }}>
        <p style={{ color: '#92400e' }}>Cargando HOSTAL TOGA...</p>
      </div>
    )
  }

  // VISTA ADMIN
  if (view === 'admin') {
    return (
      <div style={{ minHeight: '100vh', maxWidth: 500, margin: '0 auto', backgroundColor: '#fff' }}>
        <div style={{ background: '#1e3a5f', color: 'white', padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => setView('chat')} style={{ background: 'none', border: 'none', color: 'white', fontSize: 24, cursor: 'pointer' }}>←</button>
          <h1 style={{ margin: 0, fontSize: 18 }}>⚙️ Administración</h1>
        </div>

        <div style={{ padding: 20 }}>
          {!adminLoggedIn ? (
            <div style={{ backgroundColor: '#f8fafc', padding: 24, borderRadius: 12, border: '1px solid #e2e8f0' }}>
              <h2 style={{ margin: '0 0 16px 0', color: '#1e3a5f' }}>🔐 Acceso Administrador</h2>
              <p style={{ color: '#64748b', marginBottom: 16, fontSize: 14 }}>
                Introduce la contraseña para acceder al panel de administración.
              </p>
              <input
                type="password"
                value={adminPassword}
                onChange={e => setAdminPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAdminLogin()}
                placeholder="Contraseña"
                style={{ width: '100%', padding: 14, border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 16, boxSizing: 'border-box', marginBottom: 12 }}
              />
              <button
                onClick={handleAdminLogin}
                style={{ width: '100%', padding: 14, backgroundColor: '#1e3a5f', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', fontSize: 16 }}
              >
                Acceder
              </button>
            </div>
          ) : (
            <div>
              <div style={{ backgroundColor: '#ecfdf5', padding: 20, borderRadius: 12, border: '1px solid #10b981', marginBottom: 20 }}>
                <h3 style={{ margin: '0 0 8px 0', color: '#065f46' }}>📊 Estado del Menú</h3>
                <p style={{ margin: 0, color: '#047857' }}>
                  ✅ {menuData.length} productos cargados<br/>
                  📁 {categories.length} categorías
                </p>
              </div>

              <div style={{ backgroundColor: '#f8fafc', padding: 20, borderRadius: 12, border: '1px solid #e2e8f0', marginBottom: 20 }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1e3a5f' }}>📤 Actualizar Menú desde Excel</h3>
                <p style={{ color: '#64748b', fontSize: 14, marginBottom: 16 }}>
                  Sube un archivo Excel (.xlsx) con las columnas: <strong>categoria, nombre, precio, ingredientes, alergenos</strong>
                </p>
                
                <label style={{ display: 'block', width: '100%', padding: 20, border: '2px dashed #cbd5e1', borderRadius: 8, textAlign: 'center', cursor: 'pointer', backgroundColor: uploading ? '#f1f5f9' : 'white' }}>
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleExcelUpload}
                    disabled={uploading}
                    style={{ display: 'none' }}
                  />
                  {uploading ? (
                    <span style={{ color: '#64748b' }}>⏳ Subiendo y procesando...</span>
                  ) : (
                    <span style={{ color: '#1e3a5f' }}>📁 Click para seleccionar archivo Excel</span>
                  )}
                </label>

                {uploadMessage && (
                  <div style={{ marginTop: 12, padding: 12, backgroundColor: uploadMessage.includes('✅') ? '#ecfdf5' : '#fef2f2', borderRadius: 8, color: uploadMessage.includes('✅') ? '#065f46' : '#991b1b' }}>
                    {uploadMessage}
                  </div>
                )}
              </div>

              <div style={{ backgroundColor: '#fffbeb', padding: 20, borderRadius: 12, border: '1px solid #fbbf24', marginBottom: 20 }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#92400e' }}>📝 Formato del Excel</h3>
                <p style={{ margin: 0, color: '#78716c', fontSize: 13 }}>
                  El archivo debe tener estas columnas (el orden no importa):
                </p>
                <ul style={{ margin: '8px 0 0 0', paddingLeft: 20, color: '#78716c', fontSize: 13 }}>
                  <li><strong>categoria</strong> - Categoría del plato</li>
                  <li><strong>nombre</strong> - Nombre del plato</li>
                  <li><strong>precio</strong> - Precio en euros</li>
                  <li><strong>ingredientes</strong> - Ingredientes</li>
                  <li><strong>alergenos</strong> - Alérgenos o "Ninguno"</li>
                </ul>
              </div>

              <div style={{ backgroundColor: '#fef2f2', padding: 16, borderRadius: 12, border: '1px solid #fca5a5' }}>
                <p style={{ margin: 0, color: '#991b1b', fontSize: 14 }}>
                  ⚠️ <strong>Importante:</strong> Al subir un nuevo Excel se eliminarán todos los productos anteriores y se reemplazarán con los nuevos.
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
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', maxWidth: 450, margin: '0 auto', backgroundColor: '#fff' }}>
        <div style={{ background: '#b45309', color: 'white', padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => setView('chat')} style={{ background: 'none', border: 'none', color: 'white', fontSize: 24, cursor: 'pointer' }}>←</button>
          <h1 style={{ margin: 0, fontSize: 18 }}>📋 Nuestro Menú</h1>
        </div>
        
        {menuLoading ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ color: '#92400e' }}>Cargando menú...</p>
          </div>
        ) : (
          <>
            <div style={{ padding: 8, backgroundColor: '#fffbeb', overflowX: 'auto', display: 'flex', gap: 6 }}>
              {categories.map(cat => (
                <button key={cat} onClick={() => setSelectedCategory(cat)} style={{
                  padding: '8px 14px', fontSize: 13, border: selectedCategory === cat ? '2px solid #d97706' : '1px solid #fbbf24',
                  borderRadius: 20, backgroundColor: selectedCategory === cat ? '#fef3c7' : 'white', cursor: 'pointer', whiteSpace: 'nowrap'
                }}>{getCategoryIcon(cat)} {cat}</button>
              ))}
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 12, backgroundColor: '#fffbeb' }}>
              {getMenuByCategory(selectedCategory).map((item, idx) => (
                <div key={idx} style={{ backgroundColor: 'white', padding: 14, borderRadius: 8, marginBottom: 8, border: '1px solid #fde68a' }}>
                  <div style={{ fontWeight: 'bold', color: '#333', fontSize: 15 }}>{item.nombre}</div>
                  <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>{item.ingredientes}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                    <span style={{ fontWeight: 'bold', color: '#d97706', fontSize: 15 }}>{item.precio.toFixed(2)}€</span>
                    {item.alergenos !== 'Ninguno' && <span style={{ fontSize: 11, color: '#dc2626', backgroundColor: '#fef2f2', padding: '2px 6px', borderRadius: 4 }}>⚠️ {item.alergenos}</span>}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div style={{ padding: 12, backgroundColor: 'white', borderTop: '1px solid #eee' }}>
          <button onClick={() => setView('chat')} style={{ width: '100%', padding: 14, backgroundColor: '#d97706', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', fontSize: 16 }}>
            Volver al chat
          </button>
        </div>
      </div>
    )
  }

  // VISTA RESERVA
  if (view === 'reserva') {
    return (
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', maxWidth: 450, margin: '0 auto', backgroundColor: '#fff' }}>
        <div style={{ background: '#b45309', color: 'white', padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => setView('chat')} style={{ background: 'none', border: 'none', color: 'white', fontSize: 24, cursor: 'pointer' }}>←</button>
          <h1 style={{ margin: 0, fontSize: 18 }}>📅 Hacer Reserva</h1>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 16, backgroundColor: '#fffbeb' }}>
          <div style={{ backgroundColor: 'white', padding: 16, borderRadius: 12, border: '1px solid #fde68a' }}>
            
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: '600', color: '#333' }}>Nombre</label>
              <input 
                value={nombre} 
                onChange={e => setNombre(e.target.value)} 
                placeholder="Tu nombre" 
                style={{ width: '100%', padding: 12, border: '2px solid #e5e7eb', borderRadius: 8, fontSize: 16, boxSizing: 'border-box' }} 
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: '600', color: '#333' }}>WhatsApp / Teléfono</label>
              <input 
                value={telefono} 
                onChange={e => setTelefono(e.target.value)} 
                placeholder="Ej: 626123456" 
                style={{ width: '100%', padding: 12, border: '2px solid #e5e7eb', borderRadius: 8, fontSize: 16, boxSizing: 'border-box' }} 
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: '600', color: '#333' }}>Fecha</label>
              <input 
                value={fecha} 
                onChange={e => setFecha(e.target.value)} 
                type="date" 
                style={{ width: '100%', padding: 12, border: '2px solid #e5e7eb', borderRadius: 8, fontSize: 16, boxSizing: 'border-box' }} 
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: '600', color: '#333' }}>Hora</label>
              <select 
                value={hora} 
                onChange={e => setHora(e.target.value)}
                style={{ width: '100%', padding: 12, border: '2px solid #e5e7eb', borderRadius: 8, fontSize: 16, boxSizing: 'border-box', backgroundColor: 'white' }}
              >
                <option value="">Selecciona una hora</option>
                <option value="09:00">09:00</option>
                <option value="09:30">09:30</option>
                <option value="10:00">10:00</option>
                <option value="10:30">10:30</option>
                <option value="11:00">11:00</option>
                <option value="11:30">11:30</option>
                <option value="12:00">12:00</option>
                <option value="12:30">12:30</option>
                <option value="13:00">13:00</option>
                <option value="13:30">13:30</option>
                <option value="14:00">14:00</option>
                <option value="14:30">14:30</option>
                <option value="15:00">15:00</option>
                <option value="19:30">19:30</option>
                <option value="20:00">20:00</option>
                <option value="20:30">20:30</option>
                <option value="21:00">21:00</option>
                <option value="21:30">21:30</option>
                <option value="22:00">22:00</option>
                <option value="22:30">22:30</option>
              </select>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: '600', color: '#333' }}>Nº de personas</label>
              <select 
                value={personas} 
                onChange={e => setPersonas(e.target.value)}
                style={{ width: '100%', padding: 12, border: '2px solid #e5e7eb', borderRadius: 8, fontSize: 16, boxSizing: 'border-box', backgroundColor: 'white' }}
              >
                <option value="1">1 persona</option>
                <option value="2">2 personas</option>
                <option value="3">3 personas</option>
                <option value="4">4 personas</option>
                <option value="5">5 personas</option>
                <option value="6">6 personas</option>
                <option value="7">7 personas</option>
                <option value="8">8 personas</option>
                <option value="9">9 personas</option>
                <option value="10">10 personas</option>
                <option value="11">11 personas</option>
                <option value="12">12+ personas</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: '600', color: '#333' }}>Notas (opcional)</label>
              <input 
                value={notas} 
                onChange={e => setNotas(e.target.value)} 
                placeholder="Alergias, ocasiones especiales..." 
                style={{ width: '100%', padding: 12, border: '2px solid #e5e7eb', borderRadius: 8, fontSize: 16, boxSizing: 'border-box' }} 
              />
            </div>
          </div>

          <div style={{ marginTop: 16, padding: 14, backgroundColor: '#dcfce7', borderRadius: 12, border: '1px solid #22c55e' }}>
            <p style={{ margin: 0, fontSize: 14, color: '#166534', textAlign: 'center' }}>
              💬 O reserva por WhatsApp: <strong style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => openWhatsApp('Hola, quiero hacer una reserva')}>+34 626 063 608</strong>
            </p>
          </div>
        </div>

        <div style={{ padding: 12, backgroundColor: 'white', borderTop: '1px solid #eee' }}>
          <button 
            onClick={submitReserva} 
            style={{ width: '100%', padding: 16, backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', fontSize: 17 }}
          >
            ✅ Enviar Reserva
          </button>
        </div>
      </div>
    )
  }

  // VISTA PEDIDO
  if (view === 'pedido') {
    return (
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', maxWidth: 450, margin: '0 auto', backgroundColor: '#fff' }}>
        <div style={{ background: '#16a34a', color: 'white', padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={() => setView('chat')} style={{ background: 'none', border: 'none', color: 'white', fontSize: 24, cursor: 'pointer' }}>←</button>
            <h1 style={{ margin: 0, fontSize: 18 }}>🛒 Pedido para Recoger</h1>
          </div>
          {cart.length > 0 && <span style={{ backgroundColor: 'white', color: '#16a34a', padding: '6px 12px', borderRadius: 20, fontWeight: 'bold' }}>{cartTotal.toFixed(2)}€</span>}
        </div>

        {menuLoading ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ color: '#16a34a' }}>Cargando menú...</p>
          </div>
        ) : (
          <>
            <div style={{ padding: 8, backgroundColor: '#f0fdf4', overflowX: 'auto', display: 'flex', gap: 6 }}>
              {categories.map(cat => (
                <button key={cat} onClick={() => setSelectedCategory(cat)} style={{
                  padding: '6px 12px', fontSize: 12, border: selectedCategory === cat ? '2px solid #16a34a' : '1px solid #86efac',
                  borderRadius: 16, backgroundColor: selectedCategory === cat ? '#dcfce7' : 'white', cursor: 'pointer', whiteSpace: 'nowrap'
                }}>{getCategoryIcon(cat)} {cat.split(' ')[0]}</button>
              ))}
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 8, backgroundColor: '#f0fdf4' }}>
              {getMenuByCategory(selectedCategory).map((item, idx) => {
                const inCart = cart.find(i => i.nombre === item.nombre)
                return (
                  <div key={idx} style={{ backgroundColor: 'white', padding: 12, borderRadius: 8, marginBottom: 6, border: '1px solid #bbf7d0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 'bold', fontSize: 14, color: '#333' }}>{item.nombre}</div>
                      <div style={{ fontWeight: 'bold', color: '#16a34a', fontSize: 14, marginTop: 2 }}>{item.precio.toFixed(2)}€</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {inCart && <span style={{ backgroundColor: '#dcfce7', padding: '4px 10px', borderRadius: 12, fontSize: 14, color: '#166534', fontWeight: 'bold' }}>{inCart.cantidad}</span>}
                      <button onClick={() => addToCart(item)} style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid #16a34a', backgroundColor: '#dcfce7', color: '#16a34a', cursor: 'pointer', fontWeight: 'bold', fontSize: 18 }}>+</button>
                      {inCart && <button onClick={() => removeFromCart(item.nombre)} style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid #dc2626', backgroundColor: '#fee2e2', color: '#dc2626', cursor: 'pointer', fontWeight: 'bold', fontSize: 18 }}>-</button>}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {cart.length > 0 && (
          <div style={{ padding: 12, backgroundColor: 'white', borderTop: '2px solid #e5e7eb' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
              <input 
                value={pedidoNombre} 
                onChange={e => setPedidoNombre(e.target.value)} 
                placeholder="Tu nombre *" 
                style={{ width: '100%', padding: 12, border: '2px solid #e5e7eb', borderRadius: 8, fontSize: 15, boxSizing: 'border-box' }} 
              />
              <input 
                value={pedidoTelefono} 
                onChange={e => setPedidoTelefono(e.target.value)} 
                placeholder="WhatsApp *" 
                style={{ width: '100%', padding: 12, border: '2px solid #e5e7eb', borderRadius: 8, fontSize: 15, boxSizing: 'border-box' }} 
              />
            </div>
            <div style={{ marginBottom: 8 }}>
              <select 
                value={pedidoHora} 
                onChange={e => setPedidoHora(e.target.value)}
                style={{ width: '100%', padding: 12, border: '2px solid #e5e7eb', borderRadius: 8, fontSize: 15, boxSizing: 'border-box', backgroundColor: 'white' }}
              >
                <option value="">Selecciona hora de recogida *</option>
                <option value="09:00">09:00</option>
                <option value="09:30">09:30</option>
                <option value="10:00">10:00</option>
                <option value="10:30">10:30</option>
                <option value="11:00">11:00</option>
                <option value="11:30">11:30</option>
                <option value="12:00">12:00</option>
                <option value="12:30">12:30</option>
                <option value="13:00">13:00</option>
                <option value="13:30">13:30</option>
                <option value="14:00">14:00</option>
                <option value="14:30">14:30</option>
                <option value="15:00">15:00</option>
                <option value="19:30">19:30</option>
                <option value="20:00">20:00</option>
                <option value="20:30">20:30</option>
                <option value="21:00">21:00</option>
                <option value="21:30">21:30</option>
                <option value="22:00">22:00</option>
                <option value="22:30">22:30</option>
              </select>
            </div>
            <input 
              value={pedidoNotas} 
              onChange={e => setPedidoNotas(e.target.value)} 
              placeholder="Notas (sin cebolla, poco hecha...)" 
              style={{ width: '100%', padding: 12, border: '2px solid #e5e7eb', borderRadius: 8, fontSize: 15, marginBottom: 10, boxSizing: 'border-box' }} 
            />
            <button 
              onClick={submitPedido} 
              style={{ width: '100%', padding: 16, backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', fontSize: 17 }}
            >
              🛒 Enviar Pedido - {cartTotal.toFixed(2)}€
            </button>
          </div>
        )}
      </div>
    )
  }

  // VISTA CHAT (por defecto)
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', maxWidth: 450, margin: '0 auto', backgroundColor: '#fff' }}>
      
      <div style={{ background: '#b45309', color: 'white', padding: 16 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>🍽️ HOSTAL TOGA</h1>
        <p style={{ margin: '4px 0 0 0', fontSize: 13, opacity: 0.9 }}>Tu asistente virtual</p>
      </div>

      <div style={{ padding: 10, backgroundColor: '#fffbeb', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button onClick={() => setView('reserva')} style={{ padding: '10px 14px', fontSize: 13, border: '2px solid #d97706', borderRadius: 20, backgroundColor: 'white', cursor: 'pointer', fontWeight: '500' }}>📅 Reservar</button>
        <button onClick={() => setView('pedido')} style={{ padding: '10px 14px', fontSize: 13, border: '2px solid #16a34a', borderRadius: 20, backgroundColor: '#dcfce7', color: '#16a34a', cursor: 'pointer', fontWeight: '500' }}>🛒 Pedir</button>
        <button onClick={() => setView('menu')} style={{ padding: '10px 14px', fontSize: 13, border: '2px solid #d97706', borderRadius: 20, backgroundColor: 'white', cursor: 'pointer', fontWeight: '500' }}>📋 Menú</button>
        <button onClick={() => sendMessage('¿Cuál es el horario?')} style={{ padding: '10px 14px', fontSize: 13, border: '2px solid #d97706', borderRadius: 20, backgroundColor: 'white', cursor: 'pointer', fontWeight: '500' }}>🕐 Horario</button>
        <button onClick={() => sendMessage('información de contacto')} style={{ padding: '10px 14px', fontSize: 13, border: '2px solid #d97706', borderRadius: 20, backgroundColor: 'white', cursor: 'pointer', fontWeight: '500' }}>📞 Contacto</button>
        <button onClick={() => openWhatsApp('Hola, quiero hacer una consulta')} style={{ padding: '10px 14px', fontSize: 13, border: '2px solid #16a34a', borderRadius: 20, backgroundColor: '#dcfce7', color: '#16a34a', cursor: 'pointer', fontWeight: '500' }}>💬 WhatsApp</button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 16, backgroundColor: '#fffbeb' }}>
        {messages.map((msg) => (
          <div key={msg.id} style={{ marginBottom: 12, textAlign: msg.role === 'user' ? 'right' : 'left' }}>
            <div style={{
              display: 'inline-block', padding: '12px 16px', borderRadius: 18, maxWidth: '85%',
              backgroundColor: msg.role === 'user' ? '#d97706' : 'white', color: msg.role === 'user' ? 'white' : '#333',
              border: msg.role === 'user' ? 'none' : '1px solid #fde68a', fontSize: 15, whiteSpace: 'pre-wrap', textAlign: 'left'
            }}>
              {msg.content.split('**').map((part, i) => i % 2 === 1 ? <strong key={i}>{part}</strong> : part)}
            </div>
            <div style={{ fontSize: 11, color: '#999', marginTop: 4, marginRight: msg.role === 'user' ? 4 : 0, marginLeft: msg.role === 'assistant' ? 4 : 0 }}>{msg.time}</div>
          </div>
        ))}
        {isLoading && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'inline-block', padding: '12px 16px', borderRadius: 18, backgroundColor: 'white', border: '1px solid #fde68a', fontSize: 15 }}>⏳ Pensando...</div>
          </div>
        )}
      </div>

      <div style={{ padding: 12, backgroundColor: 'white', borderTop: '1px solid #eee', display: 'flex', gap: 8 }}>
        <input
          style={{ flex: 1, padding: 14, border: '2px solid #fbbf24', borderRadius: 24, fontSize: 15, outline: 'none' }}
          value={inputMessage} onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()} placeholder="Escribe tu mensaje..." disabled={isLoading}
        />
        <button onClick={() => sendMessage()} disabled={!inputMessage.trim() || isLoading} style={{
          padding: '14px 22px', backgroundColor: inputMessage.trim() && !isLoading ? '#d97706' : '#fbbf24',
          color: 'white', border: 'none', borderRadius: 24, cursor: 'pointer', fontWeight: 'bold', fontSize: 15
        }}>Enviar</button>
      </div>
    </div>
  )
}
