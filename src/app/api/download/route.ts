import { NextResponse } from 'next/server'
import { readFile } from 'fs/promises'

export async function GET() {
  try {
    const file = await readFile('/home/z/my-project/download/hostal_toga_archivos.zip')
    
    return new NextResponse(file, {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="hostal_toga_archivos.zip"',
      }
    })
  } catch {
    return NextResponse.json({ error: 'Error al leer archivo' }, { status: 500 })
  }
}
