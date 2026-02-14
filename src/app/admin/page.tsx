'use client'

import { useState, useEffect } from 'react'

interface MenuItem {
  id?: string
  categoria: string
  nombre: string
  precio: number
  ingredientes: string
  alergenos: string
}

const ADMIN_PASSWORD = 'toga2024'

const theme = {
  bg: '#0a0a0a',
  bgCard: '#141414',
  bgInput: '#1f1f1f',
  primary: '#f97316',
  primaryDark: '#ea580c',
  secondary: '#22c55e',
  text: '#fafafa',
  textMuted: '#a1a1aa',
  textDim: '#71717a',
  border: '#27272a',
  borderLight: '#3f3f46',
  error: '#ef4444',
  success: '#22c55e',
}

export default function AdminPage() {
  const [mounted, setMounted] = useState(false)
  const [password, setPassword] = useState('')
  const [loggedIn, setLoggedIn] = useState(false)
  const [menuData, setMenuData] = useState<MenuItem[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setMounted(true)
    loadMenu()
  }, [])

  const loadMenu = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/admin/menu')
      const data = await res.json()
      if (data.items) {
        setMenuData(data.items)
        const cats = [...new Set(data.items.map((item: MenuItem) => item.categoria))]
        setCategories(cats)
      }
    } catch (error) {
      console.error('Error cargando menú:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = () => {
    if (password === ADMIN_PASSWORD) {
      setLoggedIn(true)
    } else {
      alert('❌ Contraseña incorrecta')
    }
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setMessage('')

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('password', ADMIN_PASSWORD)

      const res = await fetch('/api/admin/menu', {
        method: 'POST',
        body: formData
      })

      const data = await res.json()

      if (res.ok) {
        setMessage(`✅ ${data.message}`)
        await loadMenu()
      } else {
        setMessage(`❌ ${data.error || 'Error al subir'}`)
      }
    } catch (error) {
      setMessage('❌ Error de conexión')
    } finally {
      setUploading(false)
    }
  }

  if (!mounted) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme.bg }}>
        <p style={{ color: theme.textMuted }}>Cargando...</p>
      </div>
    )
  }

  if (!loggedIn) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme.bg, fontFamily: 'system-ui, -apple-system, sans-serif', padding: 20 }}>
        <div style={{ background: theme.bgCard, padding: 40, borderRadius: 20, border: `1px solid ${theme.border}`, maxWidth: 380, width: '100%' }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDark})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 16px' }}>🔐</div>
            <h1 style={{ margin: 0, color: theme.text, fontSize: 22, fontWeight: 700 }}>Panel Admin</h1>
            <p style={{ color: theme.textMuted, marginTop: 8, fontSize: 14 }}>HOSTAL TOGA</p>
          </div>
          
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            placeholder="Contraseña"
            style={{
              width: '100%',
              padding: 16,
              background: theme.bgInput,
              border: `1px solid ${theme.border}`,
              borderRadius: 12,
              fontSize: 16,
              color: theme.text,
              boxSizing: 'border-box',
              marginBottom: 12,
              outline: 'none'
            }}
          />
          
          <button
            onClick={handleLogin}
            style={{
              width: '100%',
              padding: 16,
              background: theme.primary,
              color: theme.text,
              border: 'none',
              borderRadius: 12,
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'background 0.2s'
            }}
          >
            Acceder
          </button>
          
          <p style={{ textAlign: 'center', marginTop: 24, color: theme.textDim, fontSize: 12 }}>
            Panel solo para administradores
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: theme.bg, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Header */}
      <header style={{ background: theme.bgCard, color: theme.text, padding: '16px 24px', borderBottom: `1px solid ${theme.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>Administración</h1>
        <button onClick={() => setLoggedIn(false)} style={{ background: 'none', border: `1px solid ${theme.border}`, color: theme.textMuted, padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
          Cerrar sesión
        </button>
      </header>

      <div style={{ padding: 24, maxWidth: 600, margin: '0 auto' }}>
        {/* Estado */}
        <div style={{ background: theme.bgCard, padding: 20, borderRadius: 16, border: `1px solid ${theme.border}`, marginBottom: 20 }}>
          <h2 style={{ margin: '0 0 12px 0', color: theme.text, fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Estado del menú</h2>
          {loading ? (
            <p style={{ color: theme.textMuted, margin: 0 }}>Cargando...</p>
          ) : (
            <div style={{ display: 'flex', gap: 24 }}>
              <div>
                <div style={{ fontSize: 28, fontWeight: 700, color: theme.text }}>{menuData.length}</div>
                <div style={{ fontSize: 12, color: theme.textMuted }}>Productos</div>
              </div>
              <div>
                <div style={{ fontSize: 28, fontWeight: 700, color: theme.text }}>{categories.length}</div>
                <div style={{ fontSize: 12, color: theme.textMuted }}>Categorías</div>
              </div>
            </div>
          )}
        </div>

        {/* Upload */}
        <div style={{ background: theme.bgCard, padding: 24, borderRadius: 16, border: `1px solid ${theme.border}`, marginBottom: 20 }}>
          <h2 style={{ margin: '0 0 16px 0', color: theme.text, fontSize: 16, fontWeight: 600 }}>Actualizar menú desde Excel</h2>
          
          <label style={{
            display: 'block',
            padding: 32,
            border: `2px dashed ${theme.borderLight}`,
            borderRadius: 12,
            textAlign: 'center',
            cursor: uploading ? 'wait' : 'pointer',
            transition: 'border-color 0.2s'
          }}>
            <input type="file" accept=".xlsx,.xls" onChange={handleUpload} disabled={uploading} style={{ display: 'none' }} />
            <div style={{ fontSize: 40, marginBottom: 12 }}>📁</div>
            {uploading ? (
              <span style={{ color: theme.textMuted, fontSize: 15 }}>Procesando archivo...</span>
            ) : (
              <span style={{ color: theme.text, fontSize: 15 }}>
                <strong style={{ color: theme.primary }}>Click para seleccionar</strong> archivo Excel
              </span>
            )}
          </label>

          {message && (
            <div style={{
              marginTop: 16,
              padding: 14,
              borderRadius: 10,
              background: message.includes('✅') ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              color: message.includes('✅') ? theme.success : theme.error,
              fontSize: 14,
              fontWeight: 500
            }}>
              {message}
            </div>
          )}
        </div>

        {/* Format */}
        <div style={{ background: theme.bgCard, padding: 20, borderRadius: 16, border: `1px solid ${theme.border}`, marginBottom: 20 }}>
          <h2 style={{ margin: '0 0 12px 0', color: theme.text, fontSize: 14, fontWeight: 600 }}>Formato del Excel</h2>
          <div style={{ display: 'grid', gap: 8, fontSize: 13 }}>
            <div style={{ color: theme.textMuted }}><span style={{ color: theme.text }}>categoria</span> — HAMBURGUESAS, TAPAS...</div>
            <div style={{ color: theme.textMuted }}><span style={{ color: theme.text }}>nombre</span> — Nombre del plato</div>
            <div style={{ color: theme.textMuted }}><span style={{ color: theme.text }}>precio</span> — 10.50</div>
            <div style={{ color: theme.textMuted }}><span style={{ color: theme.text }}>ingredientes</span> — Lista de ingredientes</div>
            <div style={{ color: theme.textMuted }}><span style={{ color: theme.text }}>alergenos</span> — Lácteos, Gluten... o "Ninguno"</div>
          </div>
        </div>

        {/* Warning */}
        <div style={{ padding: 16, borderRadius: 12, background: 'rgba(239, 68, 68, 0.1)', border: `1px solid rgba(239, 68, 68, 0.3)` }}>
          <p style={{ margin: 0, color: theme.error, fontSize: 13 }}>
            ⚠️ Al subir un Excel se reemplazará todo el menú anterior.
          </p>
        </div>

        {/* Link */}
        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <a href="/" style={{ color: theme.textMuted, textDecoration: 'none', fontSize: 14, borderBottom: `1px solid ${theme.border}` }}>
            ← Volver a la app
          </a>
        </div>
      </div>
    </div>
  )
}
