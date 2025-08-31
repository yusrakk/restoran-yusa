import { prisma } from '../../../../lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/orderItem
export async function GET() {
  try {
    const orderItems = await prisma.orderItem.findMany({
      include: {
        menu: true,
        order: {
          include: {
            waiter: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: {
        order: {
          createdAt: 'desc'
        }
      }
    });
    return NextResponse.json(orderItems);
  } catch (error) {
    console.error("Error fetching order items:", error);
    return NextResponse.json({ 
      error: "Failed to fetch order items", 
      details: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 });
  }
}

// POST /api/orderItem
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, menuId, quantity } = body;
    if (!orderId || !menuId || !quantity) {
      return NextResponse.json(
        { error: 'orderId, menuId, and quantity required' },
        { status: 400 }
      );
    }
    const newOrderItem = await prisma.orderItem.create({
      data: {
        orderId: Number(orderId),
        menuId: Number(menuId),
        quantity: Number(quantity),
      },
    });
    return NextResponse.json(newOrderItem);
  } catch (error) {
    console.error("Error creating order item:", error);
    return NextResponse.json({ 
      error: "Failed to create order item", 
      details: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 });
  }
}

// PUT /api/orderItem - Update status order item
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body;
    
    if (!id || !status) {
      return NextResponse.json({ error: "id and status required" }, { status: 400 });
    }

    // Validasi status
    const validStatuses = ['WAITING', 'COOKING', 'DONE'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updatedOrderItem = await prisma.orderItem.update({
      where: { id: parseInt(id) },
      data: { status },
      include: {
        menu: true,
        order: {
          include: {
            waiter: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    // Cek apakah semua item dalam order sudah selesai
    const allItemsInOrder = await prisma.orderItem.findMany({
      where: { orderId: updatedOrderItem.orderId }
    });

    const allItemsDone = allItemsInOrder.every(item => item.status === 'DONE');
    
    // Update status order jika semua item sudah selesai
    if (allItemsDone) {
      await prisma.order.update({
        where: { id: updatedOrderItem.orderId },
        data: { status: 'DONE' }
      });
    } else if (allItemsInOrder.some(item => item.status === 'COOKING')) {
      await prisma.order.update({
        where: { id: updatedOrderItem.orderId },
        data: { status: 'PROCESSING' }
      });
    }

    return NextResponse.json(updatedOrderItem);
  } catch (error) {
    console.error("Error updating order item:", error);
    return NextResponse.json({ 
      error: "Failed to update order item", 
      details: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 });
  }
}
