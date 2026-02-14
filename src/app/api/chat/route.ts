import { NextRequest, NextResponse } from 'next/server';

// Información del restaurante
const RESTAURANTE = {
  nombre: "HOSTAL TOGA",
  direccion: "Calle Mártires, 6, 12213 Toga, Castellón, España",
  whatsapp: "+34 626 063 608",
  telefonoFijo: "+34 964 612 548",
  email: "hostaltoga@outlook.es",
  horario: {
    lunes: "Cerrado",
    martes: "9:00 - 15:00",
    miercoles: "9:00 - 15:00",
    jueves: "9:00 - 15:00 y 19:30 - 21:30",
    viernes: "9:00 - 15:00 y 19:30 - 22:30",
    sabado: "9:00 - 15:30 y 19:30 - 23:00",
    domingo: "9:00 - 15:30 y 19:30 - 22:00"
  }
};

// Respuestas inteligentes basadas en patrones
function getSmartResponse(message: string): string {
  const m = message.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  
  // SALUDOS
  if (/\b(hola|buenas|buenos|hey|hi|hello|saludos|que tal)\b/.test(m)) {
    return `¡Hola! 👋 Bienvenido a **HOSTAL TOGA**.

🍽️ Soy tu asistente virtual. Puedo ayudarte con:
• 📅 Horarios del restaurante
• 📍 Ubicación y cómo llegar
• 📋 Menú y precios
• 🛒 Pedidos para recoger
• 📅 Reservas de mesa
• 📞 Información de contacto

¿En qué puedo ayudarte?`;
  }

  // HORARIOS
  if (/\b(horario|hora|abierto|cerrado|cuando abren|cuando cierran|apertura|cierre)\b/.test(m)) {
    return `📅 **Horario de HOSTAL TOGA:**

🔴 Lunes: Cerrado
🟢 Martes y Miércoles: 9:00 - 15:00
🟡 Jueves: 9:00 - 15:00 y 19:30 - 21:30
🟢 Viernes: 9:00 - 15:00 y 19:30 - 22:30
🟢 Sábado: 9:00 - 15:30 y 19:30 - 23:00
🟢 Domingo: 9:00 - 15:30 y 19:30 - 22:00

⏰ **Horario de cocina:**
Cierra 30 minutos antes del cierre del restaurante.

¿Te gustaría hacer una reserva? 💬`;
  }

  // UBICACIÓN
  if (/\b(ubicacion|donde|direccion|llegar|como ir|direccion|estas|situado|localizado|google|maps|gps)\b/.test(m)) {
    return `📍 **Dónde estamos:**

**HOSTAL TOGA**
Calle Mártires, 6
12213 Toga, Castellón
España

🗺️ **Cómo llegar:**
Estamos en el centro de Toga, un pequeño municipio de la comarca del Mijares en Castellón.

📱 **En Google Maps:**
Busca "Hostal Toga" o "Calle Mártires 6, Toga"

📞 **Contacto:**
• WhatsApp: +34 626 063 608
• Teléfono fijo: 964 612 548

¡Te esperamos! 🍽️`;
  }

  // TELÉFONO / CONTACTO
  if (/\b(telefono|contacto|llamar|numero|phone|contactar|hablar|voz|fijo)\b/.test(m)) {
    return `📞 **Contacto de HOSTAL TOGA:**

📱 **WhatsApp:** +34 626 063 608
(Solo mensajes, no llamadas)

☎️ **Teléfono fijo:** 964 612 548
(Para llamadas de voz)

📧 **Email:** hostaltoga@outlook.es

📍 **Dirección:**
Calle Mártires, 6
12213 Toga, Castellón

¿Necesitas hacer una reserva o pedido?`;
  }

  // MENÚ
  if (/\b(menu|carta|comida|plato|comer|precio|cuanto cuesta|hamburguesa|bocadillo|pizza|ensalada|postre|tapa)\b/.test(m)) {
    return `🍽️ **Nuestro Menú:**

🍔 **Hamburguesas:** 9.00€ - 10.50€
Tex-Mex, Cabra & Whisky, Bacon Krispy, Trufada...

🥪 **Bocadillos Especiales:** 6.00€
Vege y Tal, De Aquí, El Mi@, Ultramar

🥖 **Bocadillos Clásicos:** 3.40€ - 5.00€
Bacon, Lomo, Tortilla, Longaniza...

🍖 **Costillas BBQ:** 12.00€
Con patata y ensalada

🥗 **Ensaladas:** 7.50€ - 9.75€
Cabra, Cesar, Tropical, De la Huerta

🍕 **Pizzas:** 11.00€ - 13.50€
Carbonara, 4 Quesos, Peperoni, Tropical...

🥘 **Tapas:** 4.00€ - 12.00€
Bravas, Calamares, Croquetas, Alitas...

🍰 **Postres:** 2.00€ - 5.00€
Cheesecake, Crepe, Gofre, Coulant...

💡 Pulsa **📋 Menú** para ver el menú completo.

¿Qué te gustaría pedir?`;
  }

  // RESERVAS
  if (/\b(reserva|mesa|reservar|booking|sentarse|para cenar|para comer|grupo|comensales|personas)\b/.test(m)) {
    return `📅 **Reservas en HOSTAL TOGA:**

Puedes reservar de forma sencilla:

1️⃣ Pulsa el botón **📅 Reservar** en el menú
2️⃣ Rellena tus datos (nombre, teléfono, fecha, hora, personas)
3️⃣ Confirma la reserva

📱 **O por WhatsApp:** +34 626 063 608

☎️ **O llamando al:** 964 612 548

👥 **Grupos grandes:**
Para grupos de más de 10 personas, te recomendamos contactarnos con antelación.

¿Quieres hacer una reserva ahora?`;
  }

  // PEDIDOS
  if (/\b(pedir|pedido|recoger|delivery|llevar|encargar|para llevar|order)\b/.test(m)) {
    return `🛒 **Pedidos para recoger:**

Haz tu pedido de forma sencilla:

1️⃣ Pulsa **🛒 Pedir** en el menú
2️⃣ Elige los productos del menú
3️⃣ Indica hora de recogida y tus datos
4️⃣ Confirma el pedido

⏰ **Tiempo de preparación:**
Aproximadamente 20-30 minutos

📍 **Recogida:**
Calle Mártires, 6, Toga

📱 **O pide por WhatsApp:** +34 626 063 608

¿Qué te gustaría pedir?`;
  }

  // PRECIOS / CARTA
  if (/\b(precio|cuanto|caro|barato|coste|pagar|euro|€)\b/.test(m)) {
    return `💰 **Precios de HOSTAL TOGA:**

🥖 **Bocadillos:** desde 3.40€
🍔 **Hamburguesas:** desde 9.00€
🥗 **Ensaladas:** desde 7.50€
🍕 **Pizzas:** desde 11.00€
🍖 **Costillas BBQ:** 12.00€
🥘 **Tapas:** desde 4.00€
🍰 **Postres:** desde 2.00€

💳 **Formas de pago:**
Efectivo y tarjeta

💡 Pulsa **📋 Menú** para ver todos los precios detallados.

¿Te gustaría saber el precio de algo en concreto?`;
  }

  // ALÉRGENOS
  if (/\b(alergeno|alergia|intolerancia|gluten|lacteos|huevo|frutos secos|sin gluten|celiaquico|celiaco)\b/.test(m)) {
    return `⚠️ **Alérgenos en HOSTAL TOGA:**

Informamos de alérgenos en todos nuestros platos.

🥗 **Sin alérgenos:**
• Ensalada De la Huerta
• Alitas de pollo
• Patatas fritas

🌾 **Gluten:**
La mayoría de bocadillos y hamburguesas contienen gluten.

🥛 **Lácteos:**
Presentes en quesos, salsas y postres.

🥜 **Frutos secos:**
Ensalada Cabra contiene nueces.

💡 **Importante:** Si tienes alguna alergia o intolerancia, indícalo en las notas de tu pedido o reserva, y te asesoraremos.

¿Tienes alguna alergia específica?`;
  }

  // GRACIAS
  if (/\b(gracias|muchas gracias|thanks|agradezco|perfecto|genial|ok|vale)\b/.test(m)) {
    return `¡De nada! 😊

Gracias a ti por contactar con **HOSTAL TOGA**.

Si necesitas algo más, aquí estamos. 
📞 Llámanos al 964 612 548
📱 O escríbenos al WhatsApp: +34 626 063 608

¡Que tengas un buen día! 🍽️`;
  }

  // ADIÓS
  if (/\b(adios|hasta luego|bye|nos vemos|hasta pronto|chau)\b/.test(m)) {
    return `¡Hasta pronto! 👋

Gracias por visitar **HOSTAL TOGA**.

Te esperamos en:
📍 Calle Mártires, 6, Toga, Castellón

📞 Reservas: 964 612 548
📱 WhatsApp: +34 626 063 608

¡Buen provecho! 🍽️`;
  }

  // ESPECIALIDADES
  if (/\b(especialidad|tipico|recomendado|mejor|famoso|destacado)\b/.test(m)) {
    return `⭐ **Especialidades de HOSTAL TOGA:**

🍖 **Costillas BBQ** - 12.00€
250g de costilla de cerdo con salsa BBQ casera, patata con mantequilla y ensalada.

🍔 **Hamburguesa Trufada** - 10.50€
200g de ternera 100%, salsa de champiñones, mahonesa de trufa y camembert.

🍕 **Pizza Carbonara** - 13.50€
Base blanca cremosa con bacon, champiñones y mozzarella.

🥗 **Ensalada Cabra** - 9.75€
Con rulo de cabra, nueces y jamón.

Estos son los platos más pedidos por nuestros clientes. ¿Te gustaría probar alguno?`;
  }

  // DOMINGO/LUNES específico
  if (/\b(domingo|lunes)\b/.test(m)) {
    return `📅 **Horario específico:**

🔴 **Lunes:** CERRADO
Descanso semanal

🟢 **Domingo:**
• Comidas: 9:00 - 15:30
• Cenas: 19:30 - 22:00

Recuerda que puedes dejarnos tu reserva para cualquier otro día. ¿Te gustaría reservar?`;
  }

  // COCINA / HORARIO COCINA
  if (/\b(cocina|cocinar|ultimo pedido|ultima hora)\b/.test(m)) {
    return `👨‍🍳 **Horario de cocina:**

La cocina cierra 30 minutos antes del cierre del restaurante:

📅 **Entre semana:** Último pedido a las 14:30 (comidas) y 21:00/22:00 (cenas)
📅 **Fin de semana:** Último pedido a las 15:00 (comidas) y 22:00/22:30 (cenas)

💡 Te recomendamos hacer tu pedido con antelación.

¿Quieres hacer un pedido ahora?`;
  }

  // PARKING / APARCAMIENTO
  if (/\b(parking|aparcar|aparcamiento|coche|vehiculo)\b/.test(m)) {
    return `🚗 **Aparcamiento:**

En Toga es fácil aparcar. Hay plazas disponibles en la calle y alrededores del centro, muy cerca del restaurante.

📍 Estamos en Calle Mártires, 6, en el centro del pueblo.

¿Necesitas ayuda para llegar?`;
  }

  // PAGO
  if (/\b(pago|tarjeta|efectivo|transferencia|bizum|pagar)\b/.test(m)) {
    return `💳 **Formas de pago:**

✅ Efectivo
✅ Tarjeta de crédito/débito

📍 **En el restaurante:** Puedes pagar al recoger tu pedido o al terminar tu comida.

¿Tienes alguna otra pregunta?`;
  }

  // NIÑOS / GRUPOS
  if (/\b(nino|niño|ninos|niños|grupo|grande|celebracion|cumpleaños|evento)\b/.test(m)) {
    return `👨‍👩‍👧‍👦 **Grupos y celebraciones:**

En HOSTAL TOGA atendemos grupos y celebraciones:

🎂 Cumpleaños
🎉 Reuniones familiares
🍽️ Comidas de empresa

👥 **Para grupos grandes (+10 personas):**
Te recomendamos reservar con antelación llamando al **964 612 548** o por WhatsApp al **+34 626 063 608**.

¿Quieres organizar una celebración?`;
  }

  // RESPUESTA POR DEFECTO
  return `Gracias por tu mensaje. 🍽️

Soy el asistente virtual de **HOSTAL TOGA** y puedo ayudarte con:

• 📅 **Horarios** - Cuándo estamos abiertos
• 📍 **Ubicación** - Dónde estamos y cómo llegar
• 📋 **Menú** - Nuestra carta con precios
• 🛒 **Pedidos** - Para recoger
• 📅 **Reservas** - Mesa para comer o cenar
• 📞 **Contacto** - Teléfonos y WhatsApp
• ⭐ **Especialidades** - Nuestros platos estrella

📞 **Llámanos:** 964 612 548
📱 **WhatsApp:** +34 626 063 608

¿En qué puedo ayudarte?`;
}

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: 'Mensaje requerido' },
        { status: 400 }
      );
    }

    const responseContent = getSmartResponse(message);

    return NextResponse.json({
      success: true,
      message: responseContent
    });

  } catch (error: unknown) {
    console.error('Error en chat:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return NextResponse.json(
      { error: 'Error al procesar el mensaje', details: errorMessage },
      { status: 500 }
    );
  }
}
