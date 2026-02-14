// Datos del restaurante HOSTAL TOGA

export const restaurantInfo = {
  name: "HOSTAL TOGA",
  whatsapp: "+34626063608", // Solo WhatsApp, no llamadas
  phone: "964612548", // Teléfono fijo para llamadas de voz
  email: "hostaltoga@outlook.es",
  address: "Calle Mártires, 6, Toga, Castellón, España",
  location: {
    town: "Toga",
    province: "Castellón",
    country: "España"
  }
};

// Generar enlace de WhatsApp
export function getWhatsAppLink(message?: string): string {
  const phone = restaurantInfo.whatsapp.replace(/\+/g, '');
  const encodedMessage = message ? encodeURIComponent(message) : '';
  return `https://wa.me/${phone}${encodedMessage ? `?text=${encodedMessage}` : ''}`;
}

interface DaySchedule {
  closed: boolean;
  shifts?: { open: string; close: string }[];
  label: string;
}

export const schedule: Record<string, DaySchedule> = {
  lunes: { closed: true, label: "Cerrado" },
  martes: { 
    closed: false, 
    shifts: [{ open: "09:00", close: "15:00" }],
    label: "9:00 - 15:00" 
  },
  miercoles: { 
    closed: false, 
    shifts: [{ open: "09:00", close: "15:00" }],
    label: "9:00 - 15:00" 
  },
  jueves: { 
    closed: false, 
    shifts: [
      { open: "09:00", close: "15:00" },
      { open: "19:30", close: "21:30" }
    ],
    label: "9:00 - 15:00 y 19:30 - 21:30" 
  },
  viernes: { 
    closed: false, 
    shifts: [
      { open: "09:00", close: "15:00" },
      { open: "19:30", close: "22:30" }
    ],
    label: "9:00 - 15:00 y 19:30 - 22:30" 
  },
  sabado: { 
    closed: false, 
    shifts: [
      { open: "09:00", close: "15:30" },
      { open: "19:30", close: "23:00" }
    ],
    label: "9:00 - 15:30 y 19:30 - 23:00" 
  },
  domingo: { 
    closed: false, 
    shifts: [
      { open: "09:00", close: "15:30" },
      { open: "19:30", close: "22:00" }
    ],
    label: "9:00 - 15:30 y 19:30 - 22:00" 
  }
};

export const dayNames: Record<string, string> = {
  monday: "lunes",
  tuesday: "martes",
  wednesday: "miércoles",
  thursday: "jueves",
  friday: "viernes",
  saturday: "sábado",
  sunday: "domingo",
  lunes: "lunes",
  martes: "martes",
  miercoles: "miércoles",
  miércoles: "miércoles",
  jueves: "jueves",
  viernes: "viernes",
  sabado: "sábado",
  sábado: "sábado",
  domingo: "domingo"
};

export interface MenuItem {
  categoria: string;
  nombre: string;
  precio: number;
  ingredientes: string;
  alergenos: string;
}

export const menuCategories = [
  { id: "postres", name: "Postres", icon: "🍰" },
  { id: "ensaladas", name: "Ensaladas", icon: "🥗" },
  { id: "combina2", name: "Combina2", icon: "🍽️" },
  { id: "costillas", name: "Costillas BBQ", icon: "🍖" },
  { id: "hamburguesas", name: "Hamburguesas", icon: "🍔" },
  { id: "bocadillos-especiales", name: "Bocadillos Especiales", icon: "🥪" },
  { id: "bocadillos-clasicos", name: "Bocadillos Clásicos", icon: "🥖" },
  { id: "wraps", name: "Wraps", icon: "🌯" },
  { id: "pizzas", name: "Pizzas", icon: "🍕" },
  { id: "tapas", name: "Tapas", icon: "🥘" }
];

export const menu: MenuItem[] = [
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
  
  // SUPLEMENTOS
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

export function getMenuByCategory(category: string): MenuItem[] {
  return menu.filter(item => item.categoria.toLowerCase() === category.toLowerCase());
}

export function searchMenu(query: string): MenuItem[] {
  const lowerQuery = query.toLowerCase();
  return menu.filter(item => 
    item.nombre.toLowerCase().includes(lowerQuery) ||
    item.ingredientes.toLowerCase().includes(lowerQuery) ||
    item.categoria.toLowerCase().includes(lowerQuery)
  );
}

export function formatMenuForAI(): string {
  let text = "MENÚ DE HOSTAL TOGA:\n\n";
  const categories = [...new Set(menu.map(item => item.categoria))];
  
  categories.forEach(cat => {
    text += `📋 ${cat}:\n`;
    const items = getMenuByCategory(cat);
    items.forEach(item => {
      text += `  • ${item.nombre} - ${item.precio.toFixed(2)}€\n`;
      text += `    Ingredientes: ${item.ingredientes}\n`;
      text += `    Alérgenos: ${item.alergenos}\n`;
    });
    text += "\n";
  });
  
  return text;
}

export function getScheduleText(): string {
  return `
HORARIO DE HOSTAL TOGA:
- Lunes: Cerrado
- Martes: 9:00 - 15:00
- Miércoles: 9:00 - 15:00
- Jueves: 9:00 - 15:00 y 19:30 - 21:30
- Viernes: 9:00 - 15:00 y 19:30 - 22:30
- Sábado: 9:00 - 15:30 y 19:30 - 23:00
- Domingo: 9:00 - 15:30 y 19:30 - 22:00
  `.trim();
}

export function isOpenNow(): { open: boolean; message: string } {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  const currentTime = currentHour * 60 + currentMinute;
  
  const daySchedule = [
    schedule.domingo,
    schedule.lunes,
    schedule.martes,
    schedule.miercoles,
    schedule.jueves,
    schedule.viernes,
    schedule.sabado
  ];
  
  const today = daySchedule[dayOfWeek];
  const dayNamesES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  
  if (today.closed || !today.shifts) {
    return { open: false, message: `Hoy es ${dayNamesES[dayOfWeek]} y estamos cerrados.` };
  }
  
  for (const shift of today.shifts) {
    const [openH, openM] = shift.open.split(":").map(Number);
    const [closeH, closeM] = shift.close.split(":").map(Number);
    const openTime = openH * 60 + openM;
    const closeTime = closeH * 60 + closeM;
    
    if (currentTime >= openTime && currentTime <= closeTime) {
      return { open: true, message: `¡Estamos abiertos! Horario de hoy: ${today.label}` };
    }
  }
  
  return { open: false, message: `Ahora mismo estamos cerrados. Horario de hoy (${dayNamesES[dayOfWeek]}): ${today.label}` };
}
