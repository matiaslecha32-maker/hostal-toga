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
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1e3a5f' }}>
        <p style={{ color: 'white' }}>Cargando...</p>
      </div>
    )
  }

  if (!loggedIn) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)' }}>
        <div style={{ background: 'white', padding: 40, borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', maxWidth: 400, width: '90%' }}>
          <div style={{ textAlign: 'center', marginBottom: 30 }}>
            <div style={{ fontSize: 48, marginBottom: 10 }}>🔐</div>
            <h1 style={{ margin: 0, color: '#1e3a5f', fontSize: 24 }}>Panel de Administración</h1>
            <p style={{ color: '#666', marginTop: 8 }}>HOSTAL TOGA</p>
          </div>
          
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            placeholder="Introduce la contraseña"
            style={{
              width: '100%',
              padding: 16,
              border: '2px solid #e2e8f0',
              borderRadius: 8,
              fontSize: 16,
              boxSizing: 'border-box',
              marginBottom: 16
            }}
          />
          
          <button
            onClick={handleLogin}
            style={{
              width: '100%',
              padding: 16,
              background: '#1e3a5f',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              fontSize: 16,
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            Acceder
          </button>
          
          <p style={{ textAlign: 'center', marginTop: 20, color: '#999', fontSize: 13 }}>
            ¿Problemas? Contacta al desarrollador
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <div style={{ background: '#1e3a5f', color: 'white', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: 20 }}>⚙️ Administración - HOSTAL TOGA</h1>
        <button
          onClick={() => setLoggedIn(false)}
          style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', padding: '8px 16px', borderRadius: 6, cursor: 'pointer' }}
        >
          Cerrar sesión
        </button>
      </div>

      <div style={{ padding: 20, maxWidth: 800, margin: '0 auto' }}>
        {/* Estado */}
        <div style={{ background: '#ecfdf5', padding: 20, borderRadius: 12, border: '1px solid #10b981', marginBottom: 20 }}>
          <h2 style={{ margin: '0 0 10px 0', color: '#065f46', fontSize: 18 }}>📊 Estado del Menú</h2>
          {loading ? (
            <p style={{ color: '#047857' }}>Cargando...</p>
          ) : (
            <p style={{ color: '#047857', margin: 0 }}>
              ✅ <strong>{menuData.length}</strong> productos cargados<br/>
              📁 <strong>{categories.length}</strong> categorías: {categories.join(', ')}
            </p>
          )}
        </div>

        {/* Subir Excel */}
        <div style={{ background: 'white', padding: 24, borderRadius: 12, border: '1px solid #e2e8f0', marginBottom: 20 }}>
          <h2 style={{ margin: '0 0 16px 0', color: '#1e3a5f', fontSize: 18 }}>📤 Actualizar Menú desde Excel</h2>
          
          <p style={{ color: '#64748b', marginBottom: 20 }}>
            Sube un archivo Excel (.xlsx) con el menú. El sistema detectará automáticamente las columnas.
          </p>

          <label style={{
            display: 'block',
            padding: 30,
            border: '3px dashed #cbd5e1',
            borderRadius: 12,
            textAlign: 'center',
            cursor: uploading ? 'wait' : 'pointer',
            background: uploading ? '#f8fafc' : '#fafafa',
            transition: 'all 0.2s'
          }}>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleUpload}
              disabled={uploading}
              style={{ display: 'none' }}
            />
            <div style={{ fontSize: 48, marginBottom: 10 }}>📁</div>
            {uploading ? (
              <span style={{ color: '#64748b', fontSize: 16 }}>⏳ Procesando archivo...</span>
            ) : (
              <span style={{ color: '#1e3a5f', fontSize: 16 }}>
                <strong>Click aquí</strong> para seleccionar archivo Excel
              </span>
            )}
          </label>

          {message && (
            <div style={{
              marginTop: 16,
              padding: 16,
              borderRadius: 8,
              background: message.includes('✅') ? '#ecfdf5' : '#fef2f2',
              color: message.includes('✅') ? '#065f46' : '#991b1b',
              fontWeight: '500'
            }}>
              {message}
            </div>
          )}
        </div>

        {/* Formato */}
        <div style={{ background: '#fffbeb', padding: 20, borderRadius: 12, border: '1px solid #fbbf24', marginBottom: 20 }}>
          <h2 style={{ margin: '0 0 12px 0', color: '#92400e', fontSize: 18 }}>📝 Formato del Excel</h2>
          <p style={{ margin: '0 0 12px 0', color: '#78716c' }}>
            El archivo debe tener estas columnas (el orden no importa, el sistema las detecta automáticamente):
          </p>
          <div style={{ background: 'white', padding: 16, borderRadius: 8, fontFamily: 'monospace', fontSize: 14 }}>
            <div style={{ color: '#1e3a5f' }}>• <strong>categoria</strong> - Categoría (ej: HAMBURGUESAS, TAPAS)</div>
            <div style={{ color: '#1e3a5f' }}>• <strong>nombre</strong> - Nombre del plato</div>
            <div style={{ color: '#1e3a5f' }}>• <strong>precio</strong> - Precio en euros (ej: 10.50)</div>
            <div style={{ color: '#1e3a5f' }}>• <strong>ingredientes</strong> - Ingredientes del plato</div>
            <div style={{ color: '#1e3a5f' }}>• <strong>alergenos</strong> - Alérgenos o "Ninguno"</div>
          </div>
        </div>

        {/* Advertencia */}
        <div style={{ background: '#fef2f2', padding: 16, borderRadius: 12, border: '1px solid #fca5a5' }}>
          <p style={{ margin: 0, color: '#991b1b', fontSize: 14 }}>
            ⚠️ <strong>Importante:</strong> Al subir un nuevo Excel se eliminarán todos los productos anteriores y se reemplazarán con los nuevos del archivo.
          </p>
        </div>

        {/* Link a la app */}
        <div style={{ marginTop: 20, textAlign: 'center' }}>
          <a
            href="/"
            style={{ color: '#1e3a5f', textDecoration: 'underline', fontSize: 14 }}
          >
            ← Volver a la aplicación principal
          </a>
        </div>
      </div>
    </div>
  )
}
