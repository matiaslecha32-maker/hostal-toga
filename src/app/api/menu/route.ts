import { NextRequest, NextResponse } from 'next/server';
import { menu, getMenuByCategory, searchMenu, menuCategories } from '@/lib/restaurant-data';

// GET - Obtener menú
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    if (search) {
      const results = searchMenu(search);
      return NextResponse.json({
        success: true,
        results,
        total: results.length
      });
    }

    if (category) {
      const items = getMenuByCategory(category);
      return NextResponse.json({
        success: true,
        category,
        items,
        total: items.length
      });
    }

    // Devolver menú completo organizado por categorías
    const menuByCategory: Record<string, typeof menu> = {};
    menu.forEach(item => {
      if (!menuByCategory[item.categoria]) {
        menuByCategory[item.categoria] = [];
      }
      menuByCategory[item.categoria].push(item);
    });

    return NextResponse.json({
      success: true,
      categories: menuCategories,
      menu: menuByCategory,
      total: menu.length
    });

  } catch (error: unknown) {
    console.error('Error al obtener menú:', error);
    return NextResponse.json(
      { error: 'Error al obtener el menú' },
      { status: 500 }
    );
  }
}
