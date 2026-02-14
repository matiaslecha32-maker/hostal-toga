import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { notifyNewReservation } from '@/lib/notifications';

export async function GET() {
  try {
    const reservations = await db.reservation.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json({ success: true, reservations });
  } catch (error: unknown) {
    console.error('Error al obtener reservas:', error);
    return NextResponse.json(
      { error: 'Error al obtener reservas' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, date, time, people, notes } = body;

    if (!name || !phone || !date || !time || !people) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos: nombre, teléfono, fecha, hora y número de personas' },
        { status: 400 }
      );
    }

    const reservation = await db.reservation.create({
      data: {
        name,
        phone,
        date,
        time,
        people: parseInt(people),
        notes: notes || null,
        status: 'pending'
      }
    });

    // Enviar notificaciones
    const notification = await notifyNewReservation({
      name,
      phone,
      date,
      time,
      people: parseInt(people),
      notes
    });

    return NextResponse.json({
      success: true,
      message: 'Reserva creada correctamente',
      reservation,
      notification
    });

  } catch (error: unknown) {
    console.error('Error al crear reserva:', error);
    return NextResponse.json(
      { error: 'Error al crear la reserva' },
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

    const reservation = await db.reservation.update({
      where: { id },
      data: { status }
    });

    return NextResponse.json({
      success: true,
      message: 'Reserva actualizada',
      reservation
    });

  } catch (error: unknown) {
    console.error('Error al actualizar reserva:', error);
    return NextResponse.json(
      { error: 'Error al actualizar la reserva' },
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
        { error: 'ID de reserva requerido' },
        { status: 400 }
      );
    }

    await db.reservation.delete({
      where: { id }
    });

    return NextResponse.json({
      success: true,
      message: 'Reserva eliminada'
    });

  } catch (error: unknown) {
    console.error('Error al eliminar reserva:', error);
    return NextResponse.json(
      { error: 'Error al eliminar la reserva' },
      { status: 500 }
    );
  }
}
