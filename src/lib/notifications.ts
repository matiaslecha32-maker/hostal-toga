import nodemailer from 'nodemailer';

// Configuración de notificaciones
export const notificationConfig = {
  // Email donde recibirás las notificaciones
  toEmail: 'hostaltoga@outlook.es',
  // WhatsApp del dueño para recibir alertas
  ownerWhatsApp: '+34680903766'
};

// Función para enviar email
export async function sendEmail(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
}) {
  try {
    // Si no hay configuración SMTP, retornar sin error
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
      console.log('📧 Email no configurado. Las notificaciones solo irán por WhatsApp.');
      return { success: false, reason: 'SMTP not configured' };
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    await transporter.sendMail({
      from: `"Bot HOSTAL TOGA" <${process.env.SMTP_USER}>`,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html
    });

    return { success: true };
  } catch (error) {
    console.error('Error enviando email:', error);
    return { success: false, error };
  }
}

// Función para generar enlace de WhatsApp para el dueño
export function generateOwnerWhatsAppLink(type: 'reservation' | 'order', data: {
  name: string;
  phone: string;
  details: string;
}) {
  const message = type === 'reservation'
    ? `🆕 *NUEVA RESERVA - HOSTAL TOGA*\n\n👤 Nombre: ${data.name}\n📱 WhatsApp cliente: ${data.phone}\n\n${data.details}`
    : `🆕 *NUEVO PEDIDO - HOSTAL TOGA*\n\n👤 Nombre: ${data.name}\n📱 WhatsApp cliente: ${data.phone}\n\n${data.details}`;

  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${notificationConfig.ownerWhatsApp.replace(/\+/g, '')}?text=${encodedMessage}`;
}

// Notificación de nueva reserva
export async function notifyNewReservation(reservation: {
  name: string;
  phone: string;
  date: string;
  time: string;
  people: number;
  notes?: string | null;
}) {
  const details = `📅 Fecha: ${reservation.date}
⏰ Hora: ${reservation.time}
👥 Personas: ${reservation.people}
${reservation.notes ? `📝 Notas: ${reservation.notes}` : ''}`;

  // Intentar enviar email (si está configurado)
  const emailResult = await sendEmail({
    to: notificationConfig.toEmail,
    subject: `🆕 Nueva Reserva - ${reservation.name} - ${reservation.date} ${reservation.time}`,
    text: `NUEVA RESERVA

Nombre: ${reservation.name}
WhatsApp: ${reservation.phone}
Fecha: ${reservation.date}
Hora: ${reservation.time}
Personas: ${reservation.people}
${reservation.notes ? `Notas: ${reservation.notes}` : ''}

---
Enviado desde el Bot de HOSTAL TOGA`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
        <div style="background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">🍽️ HOSTAL TOGA</h1>
          <p style="color: #fff; margin: 10px 0 0 0;">Nueva Reserva Recibida</p>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold; width: 120px;">👤 Nombre:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${reservation.name}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold;">📱 WhatsApp:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${reservation.phone}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold;">📅 Fecha:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${reservation.date}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold;">⏰ Hora:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${reservation.time}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold;">👥 Personas:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${reservation.people}</td>
            </tr>
            ${reservation.notes ? `
            <tr>
              <td style="padding: 10px 0; font-weight: bold;">📝 Notas:</td>
              <td style="padding: 10px 0;">${reservation.notes}</td>
            </tr>
            ` : ''}
          </table>
          <div style="margin-top: 20px; padding: 15px; background: #f9f9f9; border-radius: 5px; text-align: center;">
            <p style="margin: 0; color: #666;">Enviado desde el Bot de HOSTAL TOGA</p>
          </div>
        </div>
      </div>
        `
  });

  // Generar enlace WhatsApp para el dueño
  const whatsappLink = generateOwnerWhatsAppLink('reservation', {
    name: reservation.name,
    phone: reservation.phone,
    details
  });

  return {
    emailSent: emailResult.success,
    whatsappLink
  };
}

// Notificación de nuevo pedido
export async function notifyNewOrder(order: {
  name: string;
  phone: string;
  pickupTime: string;
  items: string;
  total: number;
  notes?: string | null;
}) {
  let parsedItems;
  try {
    parsedItems = JSON.parse(order.items);
  } catch {
    parsedItems = order.items;
  }
  
  const itemsList = Array.isArray(parsedItems) 
    ? parsedItems.map((item: { nombre: string; quantity: number; precio: number }) => 
        `  • ${item.nombre} x${item.quantity} - ${(item.precio * item.quantity).toFixed(2)}€`
      ).join('\n')
    : order.items;

  const details = `⏰ Recogida: ${order.pickupTime}
💰 Total: ${order.total.toFixed(2)}€

📋 Pedido:
${itemsList}
${order.notes ? `\n📝 Notas: ${order.notes}` : ''}`;

  // Intentar enviar email (si está configurado)
  const emailResult = await sendEmail({
    to: notificationConfig.toEmail,
    subject: `🛒 Nuevo Pedido - ${order.name} - ${order.pickupTime} - ${order.total.toFixed(2)}€`,
    text: `NUEVO PEDIDO PARA RECOGER

Nombre: ${order.name}
WhatsApp: ${order.phone}
Hora de recogida: ${order.pickupTime}
Total: ${order.total.toFixed(2)}€

Productos:
${itemsList}

${order.notes ? `Notas: ${order.notes}` : ''}

---
Enviado desde el Bot de HOSTAL TOGA`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
        <div style="background: linear-gradient(135deg, #2E7D32 0%, #4CAF50 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">🛒 HOSTAL TOGA</h1>
          <p style="color: #fff; margin: 10px 0 0 0;">Nuevo Pedido para Recoger</p>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold; width: 120px;">👤 Nombre:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${order.name}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold;">📱 WhatsApp:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${order.phone}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold;">⏰ Recogida:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${order.pickupTime}</td>
            </tr>
          </table>
          
          <h3 style="margin-top: 20px; color: #333;">📋 Productos:</h3>
          <div style="background: #f9f9f9; padding: 15px; border-radius: 5px;">
            ${Array.isArray(parsedItems) ? parsedItems.map((item: { nombre: string; quantity: number; precio: number }) => 
              `<div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #ddd;">
                <span>${item.nombre} x${item.quantity}</span>
                <span>${(item.precio * item.quantity).toFixed(2)}€</span>
              </div>`
            ).join('') : order.items}
          </div>
          
          <div style="margin-top: 15px; padding: 15px; background: #e8f5e9; border-radius: 5px; text-align: right;">
            <span style="font-size: 20px; font-weight: bold; color: #2E7D32;">Total: ${order.total.toFixed(2)}€</span>
          </div>
          
          ${order.notes ? `
          <div style="margin-top: 15px; padding: 15px; background: #fff3e0; border-radius: 5px;">
            <strong>📝 Notas:</strong> ${order.notes}
          </div>
          ` : ''}
          
          <div style="margin-top: 20px; padding: 15px; background: #f9f9f9; border-radius: 5px; text-align: center;">
            <p style="margin: 0; color: #666;">Enviado desde el Bot de HOSTAL TOGA</p>
          </div>
        </div>
      </div>
        `
  });

  // Generar enlace WhatsApp para el dueño
  const whatsappLink = generateOwnerWhatsAppLink('order', {
    name: order.name,
    phone: order.phone,
    details
  });

  return {
    emailSent: emailResult.success,
    whatsappLink
  };
}
