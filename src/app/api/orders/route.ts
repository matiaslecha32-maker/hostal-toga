import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { notifyNewOrder } from '@/lib/notifications';

export async function GET() {
  try {
    const orders = await db.order.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json({ success: true, orders });
  } catch (error: unknown) {
    console.error('Error al obtener pedidos:', error);
    return NextResponse.json(
      { error: 'Error al obtener pedidos' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, pickupTime, items, total, notes } = body;

    if (!name || !phone || !pickupTime || !items || total === undefined) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos: nombre, teléfono, hora de recogida, items y total' },
        { status: 400 }
      );
    }

    const order = await db.order.create({
      data: {
        name,
        phone,
        pickupTime,
        items: typeof items === 'string' ? items : JSON.stringify(items),
        total: parseFloat(total),
        notes: notes || null,
        status: 'pending'
      }
    });

    // Enviar notificaciones
    const notification = await notifyNewOrder({
      name,
      phone,
      pickupTime,
      items: typeof items === 'string' ? items : JSON.stringify(items),
      total: parseFloat(total),
      notes
    });

    return NextResponse.json({
      success: true,
      message: 'Pedido creado correctamente',
      order,
      notification
    });

  } catch (error: unknown) {
    console.error('Error al crear pedido:', error);
    return NextResponse.json(
      { error: 'Error al crear el pedido' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: 'ID y estado son requeridos' },
        { status: 400 }
      );
    }

    const order = await db.order.update({
      where: { id },
      data: { status }
    });

    return NextResponse.json({
      success: true,
      message: 'Pedido actualizado',
      order
    });

  } catch (error: unknown) {
    console.error('Error al actualizar pedido:', error);
    return NextResponse.json(
      { error: 'Error al actualizar el pedido' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID de pedido requerido' },
        { status: 400 }
      );
    }

    await db.order.delete({
      where: { id }
    });

    return NextResponse.json({
      success: true,
      message: 'Pedido eliminado'
    });

  } catch (error: unknown) {
    console.error('Error al eliminar pedido:', error);
    return NextResponse.json(
      { error: 'Error al eliminar el pedido' },
      { status: 500 }
    );
  }
}
