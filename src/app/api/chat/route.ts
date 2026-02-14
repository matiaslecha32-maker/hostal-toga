import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';
import { 
  formatMenuForAI, 
  getScheduleText, 
  restaurantInfo, 
  isOpenNow
} from '@/lib/restaurant-data';

const SYSTEM_PROMPT = `Eres el asistente virtual de HOSTAL TOGA, un restaurante acogedor ubicado en Toga, Castellón.

INFORMACIÓN DEL RESTAURANTE:
- Nombre: ${restaurantInfo.name}
- Dirección: ${restaurantInfo.address}
- WhatsApp: ${restaurantInfo.whatsapp} (SOLO WhatsApp, no se pueden recibir llamadas)

${getScheduleText()}

MENÚ COMPLETO:
${formatMenuForAI()}

INSTRUCCIONES:
1. Sé amable, cercano y profesional. Usa un tono familiar pero respetuoso.
2. Responde siempre en español.
3. Cuando te pregunten por el menú, muestra los platos con sus precios.
4. Si preguntan por alérgenos, informa claramente qué contiene cada plato.
5. Para reservas, solicita: nombre, WhatsApp/teléfono, número de personas, fecha y hora.
6. Para pedidos para recoger, solicita: nombre, WhatsApp/teléfono, hora de recogida y qué desean.
7. Si preguntan si están abiertos, verifica el horario actual.
8. Si no sabes algo, indícalo y ofrece contactar por WhatsApp.
9. Sé conciso pero completo en tus respuestas.
10. Usa emojis con moderación para hacer la conversación más amena.
11. IMPORTANTE: El contacto es SOLO por WhatsApp, no por teléfono. Indica siempre "WhatsApp" en lugar de "teléfono".

Cuando el usuario quiera hacer una reserva, responde con un JSON en este formato:
{"type": "reservation_request"}

Cuando el usuario quiera hacer un pedido para recoger, responde con un JSON en este formato:
{"type": "order_request"}

IMPORTANTE: Solo responde con el JSON cuando sea estrictamente necesario para iniciar un proceso de reserva o pedido. En el resto de casos, responde normalmente con texto.`;

export async function POST(request: NextRequest) {
  try {
    const { message, conversationHistory = [] } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: 'Mensaje requerido' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: SYSTEM_PROMPT }
    ];

    for (const msg of conversationHistory) {
      messages.push({
        role: msg.role,
        content: msg.content
      });
    }

    messages.push({ role: 'user', content: message });

    const completion = await zai.chat.completions.create({
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000
    });

    const responseContent = completion.choices[0]?.message?.content || 'Lo siento, no pude procesar tu mensaje. ¿Podrías repetirlo?';

    let responseType = 'text';

    const status = isOpenNow();

    if (responseContent.includes('{"type": "reservation_request"}')) {
      responseType = 'reservation_request';
    } else if (responseContent.includes('{"type": "order_request"}')) {
      responseType = 'order_request';
    }

    return NextResponse.json({
      success: true,
      message: responseContent.replace(/\{"type":\s*"[^"]+"\}/g, '').trim(),
      responseType,
      isOpen: status.open,
      openStatus: status.message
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
