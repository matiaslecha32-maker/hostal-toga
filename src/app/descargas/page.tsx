'use client'

const theme = {
  bg: '#0a0a0a',
  bgCard: '#141414',
  primary: '#f97316',
  text: '#fafafa',
  textMuted: '#a1a1aa',
  border: '#27272a',
}

const files = [
  { name: 'hostal_toga_archivos.zip', size: '31 KB', icon: '📦', desc: 'Todos los archivos comprimidos' },
  { name: 'qr_hostal_toga_clientes.png', size: '7.6 KB', icon: '📱', desc: 'QR para clientes (menú y reservas)' },
  { name: 'qr_hostal_toga_admin.png', size: '9.2 KB', icon: '⚙️', desc: 'QR panel administración' },
  { name: 'qr_hostal_toga_ambos.png', size: '15 KB', icon: '🖼️', desc: 'Ambos QRs juntos para imprimir' },
  { name: 'plantilla_menu_hostal_toga.xlsx', size: '6 KB', icon: '📊', desc: 'Excel plantilla para actualizar menú' },
]

export default function DescargasPage() {
  return (
    <div style={{ minHeight: '100vh', background: theme.bg, fontFamily: 'system-ui, -apple-system, sans-serif', padding: 24 }}>
      <div style={{ maxWidth: 500, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📥</div>
          <h1 style={{ margin: 0, color: theme.text, fontSize: 24, fontWeight: 700 }}>Descargas</h1>
          <p style={{ color: theme.textMuted, marginTop: 6 }}>HOSTAL TOGA</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {files.map((file) => (
            <a
              key={file.name}
              href={`/${file.name}`}
              download={file.name}
              style={{
                background: theme.bgCard,
                borderRadius: 12,
                border: `1px solid ${theme.border}`,
                padding: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                textDecoration: 'none',
                cursor: 'pointer',
                transition: 'border-color 0.2s',
              }}
            >
              <div style={{ fontSize: 28 }}>{file.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ color: theme.text, fontWeight: 600, fontSize: 14 }}>{file.name}</div>
                <div style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>{file.desc}</div>
              </div>
              <div style={{ color: theme.primary, fontSize: 20 }}>⬇️</div>
            </a>
          ))}
        </div>

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <a href="/" style={{ color: theme.textMuted, textDecoration: 'none', fontSize: 14 }}>
            ← Volver a la app
          </a>
        </div>
      </div>
    </div>
  )
}
