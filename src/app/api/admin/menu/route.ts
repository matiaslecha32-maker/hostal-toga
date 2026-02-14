import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import * as xlsx from 'xlsx';

const prisma = new PrismaClient();

// Contraseña de administrador (en producción usar variable de entorno)
const ADMIN_PASSWORD = 'toga2024';

// GET - Obtener menú actual
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const categoria = searchParams.get('categoria');
    
    let items;
    if (categoria) {
      items = await prisma.menuItem.findMany({
        where: { 
          categoria: { equals: categoria, mode: 'insensitive' },
          activo: true 
        },
        orderBy: [{ orden: 'asc' }, { nombre: 'asc' }]
      });
    } else {
      items = await prisma.menuItem.findMany({
        where: { activo: true },
        orderBy: [{ orden: 'asc' }, { nombre: 'asc' }]
      });
    }
    
    // Si no hay items en la BD, devolver menú por defecto
    if (items.length === 0) {
      return NextResponse.json({ 
        items: getDefaultMenu(),
        source: 'default',
        message: 'No hay menú en la base de datos. Usando menú por defecto.'
      });
    }
    
    return NextResponse.json({ 
      items: items,
      source: 'database',
      total: items.length 
    });
  } catch (error) {
    console.error('Error al obtener menú:', error);
    return NextResponse.json({ error: 'Error al obtener menú' }, { status: 500 });
  }
}

// POST - Subir nuevo menú desde Excel
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const password = formData.get('password') as string;
    const file = formData.get('file') as File;
    
    // Verificar contraseña
    if (password !== ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Contraseña incorrecta' }, { status: 401 });
    }
    
    if (!file) {
      return NextResponse.json({ error: 'No se ha proporcionado archivo' }, { status: 400 });
    }
    
    // Leer archivo Excel
    const buffer = await file.arrayBuffer();
    const workbook = xlsx.read(buffer, { type: 'array' });
    
    // Obtener la primera hoja
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    
    // Convertir a JSON
    const data = xlsx.utils.sheet_to_json(sheet);
    
    if (data.length === 0) {
      return NextResponse.json({ error: 'El archivo Excel está vacío' }, { status: 400 });
    }
    
    // Procesar datos del Excel
    const menuItems = data.map((row: Record<string, unknown>, index: number) => {
      // Intentar detectar las columnas automáticamente
      const categoria = findColumnValue(row, ['categoria', 'categoría', 'category', 'cat']) || 'SIN CATEGORÍA';
      const nombre = findColumnValue(row, ['nombre', 'name', 'plato', 'producto', 'item']) || 'Sin nombre';
      const precioStr = findColumnValue(row, ['precio', 'price', 'coste', 'costo', 'valor']) || '0';
      const ingredientes = findColumnValue(row, ['ingredientes', 'ingredients', 'ingredient', 'ingred']) || '';
      const alergenos = findColumnValue(row, ['alergenos', 'alérgenos', 'alergeno', 'alérgeno', 'allergens', 'alergias']) || 'Ninguno';
      
      // Convertir precio a número
      let precio = 0;
      if (typeof precioStr === 'number') {
        precio = precioStr;
      } else if (typeof precioStr === 'string') {
        precio = parseFloat(precioStr.replace(',', '.').replace('€', '').trim()) || 0;
      }
      
      return {
        categoria: String(categoria).toUpperCase().trim(),
        nombre: String(nombre).trim(),
        precio: precio,
        ingredientes: String(ingredientes).trim(),
        alergenos: String(alergenos).trim(),
        activo: true,
        orden: index
      };
    }).filter(item => item.nombre && item.nombre !== 'Sin nombre');
    
    // Eliminar menú anterior
    await prisma.menuItem.deleteMany({});
    
    // Insertar nuevo menú
    const result = await prisma.menuItem.createMany({
      data: menuItems
    });
    
    // Guardar fecha de actualización
    await prisma.config.upsert({
      where: { clave: 'menu_last_update' },
      update: { valor: new Date().toISOString() },
      create: { clave: 'menu_last_update', valor: new Date().toISOString() }
    });
    
    return NextResponse.json({ 
      success: true,
      message: `Menú actualizado correctamente. ${result.count} productos importados.`,
      total: result.count,
      categorias: [...new Set(menuItems.map(i => i.categoria))]
    });
    
  } catch (error) {
    console.error('Error al procesar Excel:', error);
    return NextResponse.json({ 
      error: 'Error al procesar el archivo Excel',
      details: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 500 });
  }
}

// Función auxiliar para encontrar valor de columna
function findColumnValue(row: Record<string, unknown>, possibleNames: string[]): unknown {
  const lowerRow: Record<string, unknown> = {};
  
  // Normalizar claves del row
  for (const key in row) {
    lowerRow[key.toLowerCase().trim()] = row[key];
  }
  
  // Buscar por nombres posibles
  for (const name of possibleNames) {
    const value = lowerRow[name.toLowerCase()];
    if (value !== undefined && value !== null && value !== '') {
      return value;
    }
  }
  
  return null;
}

// Menú por defecto si no hay en la base de datos
function getDefaultMenu() {
  return [
    // POSTRES
    { categoria: "POSTRES", nombre: "Cheesecake", precio: 5.00, ingredientes: "Queso crema, galleta, azúcar, huevo", alergenos: "Lácteos, Gluten, Huevo" },
    { categoria: "POSTRES", nombre: "Crepe", precio: 4.50, ingredientes: "Harina, huevo, leche, azúcar", alergenos: "Gluten, Huevo, Lácteos" },
    { categoria: "POSTRES", nombre: "Pancake", precio: 3.80, ingredientes: "Harina, huevo, leche, levadura", alergenos: "Gluten, Huevo, Lácteos" },
    { categoria: "POSTRES", nombre: "Gofre", precio: 4.50, ingredientes: "Harina, huevo, leche, azúcar", alergenos: "Gluten, Huevo, Lácteos" },
    { categoria: "POSTRES", nombre: "Coulant", precio: 4.50, ingredientes: "Chocolate, huevo, harina, mantequilla", alergenos: "Gluten, Huevo, Lácteos" },
    { categoria: "POSTRES", nombre: "Profiteroles", precio: 4.00, ingredientes: "Harina, huevo, mantequilla, chocolate", alergenos: "Gluten, Huevo, Lácteos" },
    { categoria: "POSTRES", nombre: "Piña Natural", precio: 2.00, ingredientes: "Piña", alergenos: "Ninguno" },
    
    // ENSALADAS
    { categoria: "ENSALADAS", nombre: "Cabra", precio: 9.75, ingredientes: "Lechuga, tomate, cebolla, nueces, jamón, salsa de queso, aceite balsámico, rulo de cabra", alergenos: "Lácteos, Frutos secos" },
    { categoria: "ENSALADAS", nombre: "De la Huerta", precio: 7.50, ingredientes: "Lechuga, cebolla, tomate, pepino, maíz, zanahoria", alergenos: "Ninguno" },
    { categoria: "ENSALADAS", nombre: "Cesar", precio: 9.00, ingredientes: "Lechuga, cebolla, picatostes, pollo asado, parmesano, salsa cesar", alergenos: "Gluten, Lácteos, Huevo" },
    { categoria: "ENSALADAS", nombre: "Tropical", precio: 8.00, ingredientes: "Lechuga, cebolla, tomate, piña, atún, salsa rosa", alergenos: "Pescado, Huevo" },
    
    // COMBINA2
    { categoria: "COMBINA2", nombre: "Lomo", precio: 7.00, ingredientes: "Lomo, pan", alergenos: "Gluten" },
    { categoria: "COMBINA2", nombre: "Embutido", precio: 8.00, ingredientes: "Embutido variado, pan", alergenos: "Gluten" },
    { categoria: "COMBINA2", nombre: "Pechuga", precio: 8.00, ingredientes: "Pechuga de pollo, pan", alergenos: "Gluten" },
    { categoria: "COMBINA2", nombre: "Merluza", precio: 9.00, ingredientes: "Merluza, pan", alergenos: "Gluten, Pescado" },
    { categoria: "COMBINA2", nombre: "Tortilla", precio: 5.00, ingredientes: "Huevo, patata, cebolla", alergenos: "Huevo" },
    { categoria: "COMBINA2", nombre: "Cordero", precio: 15.80, ingredientes: "Cordero, especias", alergenos: "Ninguno" },
    
    // COSTILLAS BBQ
    { categoria: "COSTILLAS BBQ", nombre: "Costillas de Cerdo BBQ", precio: 12.00, ingredientes: "250g de costilla de cerdo, salsa BBQ, patata con mantequilla, ensalada", alergenos: "Lácteos" },
    
    // HAMBURGUESAS
    { categoria: "HAMBURGUESAS", nombre: "Tex-Mex", precio: 10.00, ingredientes: "200g de ternera 100%, pico de gallo, frijoles, salsa tex, guacamole, tortitas de maíz, chedar edam, salsa de queso", alergenos: "Lácteos, Gluten" },
    { categoria: "HAMBURGUESAS", nombre: "Cabra & Whisky", precio: 10.00, ingredientes: "200g de ternera 100%, tomate especiado, cebolla caramelizada al whisky, edam, queso de cabra", alergenos: "Lácteos, Gluten" },
    { categoria: "HAMBURGUESAS", nombre: "Bacon Krispy", precio: 9.00, ingredientes: "200g de ternera 100%, salsa BBQ, cebolla frita, bacon, mahonesa, chedar", alergenos: "Lácteos, Gluten, Huevo" },
    { categoria: "HAMBURGUESAS", nombre: "Djong", precio: 9.00, ingredientes: "200g de ternera 100%, mostaza, pepinillo, cebolla, tomate especiado, chedar, lechuga", alergenos: "Lácteos, Gluten, Mostaza" },
    { categoria: "HAMBURGUESAS", nombre: "Azul", precio: 9.50, ingredientes: "200g de ternera 100%, salsa de queso azul, albahaca, gouda", alergenos: "Lácteos, Gluten" },
    { categoria: "HAMBURGUESAS", nombre: "Pulled", precio: 10.00, ingredientes: "200g de ternera 100%, costilla BBQ desmigada, chedar, gouda, lechuga, mahonesa", alergenos: "Lácteos, Gluten, Huevo" },
    { categoria: "HAMBURGUESAS", nombre: "Serrana", precio: 9.80, ingredientes: "200g de ternera 100%, jamón, queso curado, lechuga, tomate asado, edam, mahonesa", alergenos: "Lácteos, Gluten, Huevo" },
    { categoria: "HAMBURGUESAS", nombre: "Trufada", precio: 10.50, ingredientes: "200g de ternera 100%, salsa de champiñones, mahonesa de trufa, camembert, edam, lechuga", alergenos: "Lácteos, Gluten, Huevo" },
    { categoria: "HAMBURGUESAS", nombre: "Baconesa", precio: 9.50, ingredientes: "200g de ternera 100%, salsa bacon, cebolla asada, bacon, edam", alergenos: "Lácteos, Gluten, Huevo" },
    
    // BOCADILLOS ESPECIALES
    { categoria: "BOCADILLOS ESPECIALES", nombre: "Vege y Tal", precio: 6.00, ingredientes: "Lechuga, tomate, cebolla, mahonesa, lomo, bacon", alergenos: "Gluten, Huevo" },
    { categoria: "BOCADILLOS ESPECIALES", nombre: "De Aquí", precio: 6.00, ingredientes: "Longaniza, chorizo, morcilla, alioli", alergenos: "Gluten, Huevo" },
    { categoria: "BOCADILLOS ESPECIALES", nombre: "El Mi@", precio: 6.00, ingredientes: "Bacon, york, cebolla caramelizada, mahonesa, rulo de cabra", alergenos: "Gluten, Lácteos, Huevo" },
    { categoria: "BOCADILLOS ESPECIALES", nombre: "Ultramar", precio: 6.00, ingredientes: "Calamares, pimiento, alioli", alergenos: "Gluten, Moluscos, Huevo" },
    
    // BOCADILLOS CLÁSICOS
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Bacon", precio: 3.90, ingredientes: "Bacon, pan", alergenos: "Gluten" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Paté", precio: 3.90, ingredientes: "Paté, pan", alergenos: "Gluten" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Sepia", precio: 0.00, ingredientes: "Sepia, pan (consultar disponibilidad)", alergenos: "Gluten, Moluscos" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Lomo", precio: 4.00, ingredientes: "Lomo, pan", alergenos: "Gluten" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Pechuga", precio: 4.20, ingredientes: "Pechuga de pollo, pan", alergenos: "Gluten" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Jamón", precio: 3.40, ingredientes: "Jamón york, pan", alergenos: "Gluten" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Longaniza", precio: 4.20, ingredientes: "Longaniza, pan", alergenos: "Gluten" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Vegetal", precio: 5.00, ingredientes: "Lechuga, tomate, cebolla, mahonesa", alergenos: "Gluten, Huevo" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Atún", precio: 4.25, ingredientes: "Atún, pan", alergenos: "Gluten, Pescado" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Panceta", precio: 4.20, ingredientes: "Panceta, pan", alergenos: "Gluten" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Tortilla", precio: 3.50, ingredientes: "Tortilla de patata, pan", alergenos: "Gluten, Huevo" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Anchoas", precio: 5.00, ingredientes: "Anchoas, pan", alergenos: "Gluten, Pescado" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Sandwix", precio: 4.00, ingredientes: "Pan de molde, jamón, queso", alergenos: "Gluten, Lácteos" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Sandwix Vegetal", precio: 4.50, ingredientes: "Pan de molde, lechuga, tomate, mahonesa", alergenos: "Gluten, Huevo" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Tortilla Jamón", precio: 4.00, ingredientes: "Tortilla, jamón york, pan", alergenos: "Gluten, Huevo" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Suplemento Queso", precio: 0.30, ingredientes: "Queso", alergenos: "Lácteos" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Suplemento Huevo", precio: 0.80, ingredientes: "Huevo", alergenos: "Huevo" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Suplemento Carne", precio: 1.10, ingredientes: "Carne extra", alergenos: "Ninguno" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Suplemento Cebolla", precio: 0.30, ingredientes: "Cebolla", alergenos: "Ninguno" },
    { categoria: "BOCADILLOS CLÁSICOS", nombre: "Suplemento Pimiento", precio: 0.50, ingredientes: "Pimiento", alergenos: "Ninguno" },
    
    // WRAPS
    { categoria: "WRAPS", nombre: "Wrap", precio: 8.00, ingredientes: "Tortita de trigo, solomillo de pollo empanado, bacon, lechuga, tomate, salsa wrap", alergenos: "Gluten, Huevo" },
    
    // PIZZAS
    { categoria: "PIZZAS", nombre: "Pizza Carbonara", precio: 13.50, ingredientes: "Base blanca, bacon, champiñones, cebolla, mozzarella, parmesano", alergenos: "Gluten, Lácteos" },
    { categoria: "PIZZAS", nombre: "Tonno", precio: 12.50, ingredientes: "Tomate, mozzarella, atún, anchoas, olivas negras", alergenos: "Gluten, Lácteos, Pescado" },
    { categoria: "PIZZAS", nombre: "4 Quesos", precio: 12.00, ingredientes: "Tomate, mozzarella, chedar, queso azul, rulo de cabra, edam", alergenos: "Gluten, Lácteos" },
    { categoria: "PIZZAS", nombre: "Peperoni", precio: 12.50, ingredientes: "Tomate, mozzarella, peperoni, pimiento verde", alergenos: "Gluten, Lácteos" },
    { categoria: "PIZZAS", nombre: "Tropical", precio: 12.50, ingredientes: "Tomate, mozzarella, jamón york, piña", alergenos: "Gluten, Lácteos" },
    { categoria: "PIZZAS", nombre: "Prosciutto e Funghi", precio: 11.00, ingredientes: "Tomate, mozzarella, jamón york, champiñones", alergenos: "Gluten, Lácteos" },
    { categoria: "PIZZAS", nombre: "Ovo", precio: 13.00, ingredientes: "Tomate, mozzarella, bacon, sobrasada, huevo", alergenos: "Gluten, Lácteos, Huevo" },
    
    // TAPAS
    { categoria: "TAPAS", nombre: "Bravas", precio: 5.00, ingredientes: "Patatas, salsa brava", alergenos: "Gluten" },
    { categoria: "TAPAS", nombre: "Calamares", precio: 8.00, ingredientes: "Calamares rebozados", alergenos: "Gluten, Moluscos" },
    { categoria: "TAPAS", nombre: "Nuggets", precio: 6.00, ingredientes: "Nuggets de pollo", alergenos: "Gluten" },
    { categoria: "TAPAS", nombre: "Sepia", precio: 9.50, ingredientes: "Sepia a la plancha", alergenos: "Moluscos" },
    { categoria: "TAPAS", nombre: "Callos", precio: 5.50, ingredientes: "Callos guisados", alergenos: "Ninguno" },
    { categoria: "TAPAS", nombre: "Alitas", precio: 5.50, ingredientes: "Alitas de pollo", alergenos: "Ninguno" },
    { categoria: "TAPAS", nombre: "Croquetas", precio: 5.00, ingredientes: "Croquetas caseras", alergenos: "Gluten, Lácteos, Huevo" },
    { categoria: "TAPAS", nombre: "Pops Pollo", precio: 6.00, ingredientes: "Trozos de pollo rebozados", alergenos: "Gluten" },
    { categoria: "TAPAS", nombre: "Tenders", precio: 8.00, ingredientes: "Tiras de pollo empanadas", alergenos: "Gluten" },
    { categoria: "TAPAS", nombre: "Tabla Jamón y Queso", precio: 12.00, ingredientes: "Jamón ibérico, queso curado", alergenos: "Lácteos" },
    { categoria: "TAPAS", nombre: "Fingers de Queso", precio: 6.00, ingredientes: "Dedos de queso rebozados", alergenos: "Gluten, Lácteos" },
    { categoria: "TAPAS", nombre: "Ignacios", precio: 6.00, ingredientes: "Croquetas especiales", alergenos: "Gluten, Lácteos, Huevo" },
    { categoria: "TAPAS", nombre: "Patatas Fritas", precio: 4.00, ingredientes: "Patatas fritas", alergenos: "Ninguno" },
    { categoria: "TAPAS", nombre: "Patatas Bacon y Gouda", precio: 6.00, ingredientes: "Patatas, bacon, queso gouda", alergenos: "Lácteos" }
  ];
}
