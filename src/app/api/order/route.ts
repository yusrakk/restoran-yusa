import { prisma } from "../../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/order
export async function GET() {
  const orders = await prisma.order.findMany({
    include: {
      orderItems: {
        include: {
          menu: true
        }
      },
      waiter: {
        select: {
          id: true,
          name: true
        }
      },
      payment: {
        include: {
          cashier: {
            select: {
              id: true,
              name: true
            }
          }
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  return NextResponse.json(orders);
}

// POST /api/order
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { tableNumber, items, waiterId, customerName, orderItems } = body;
  
  // Support both formats: items (from waiter) and orderItems (from customer)
  const finalItems = items || orderItems;
  
  if (!tableNumber || !finalItems || finalItems.length === 0) {
    return NextResponse.json({ error: "tableNumber and items required" }, { status: 400 });
  }

  try {
    let finalWaiterId = waiterId;

    // Jika waiterId tidak dikirim, cari atau buat user waiter default
    if (!finalWaiterId) {
      let waiter = await prisma.user.findFirst({
        where: { role: 'WAITER' }
      });

      if (!waiter) {
        // Buat user waiter default jika belum ada
        waiter = await prisma.user.create({
          data: {
            name: 'Waiter Default',
            email: 'waiter@restoran.com',
            password: 'password123',
            role: 'WAITER'
          }
        });
      }
      finalWaiterId = waiter.id;
    }

    const newOrder = await prisma.order.create({
      data: {
        waiterId: finalWaiterId,
        tableNumber: Number(tableNumber),
        // customerName: customerName || null, // Commented out until migration is run
        orderItems: {
          create: finalItems.map((item: any) => ({
            menuId: item.menuId,
            quantity: item.quantity
          }))
        }
      },
      include: {
        orderItems: {
          include: {
            menu: true
          }
        },
        waiter: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    return NextResponse.json({ 
      success: true, 
      order: newOrder,
      message: customerName ? `Pesanan atas nama ${customerName} berhasil dibuat` : 'Pesanan berhasil dibuat'
    });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json({ 
      error: "Failed to create order", 
      details: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 });
  }
}
