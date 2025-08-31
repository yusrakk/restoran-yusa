import { prisma } from '../../../../../lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

// POST /api/customer/order - Khusus untuk pesanan customer via QR code
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tableNumber, customerName, selectedBank, orderItems } = body;
    
    if (!tableNumber || !orderItems || orderItems.length === 0) {
      return NextResponse.json({ error: "tableNumber and orderItems required" }, { status: 400 });
    }

    // Cari atau buat waiter default
    let waiter = await prisma.user.findFirst({
      where: { role: 'WAITER' }
    });

    if (!waiter) {
      waiter = await prisma.user.create({
        data: {
          name: 'Waiter Default',
          email: 'waiter@restoran.com',
          password: 'password123',
          role: 'WAITER'
        }
      });
    }

    // Buat pesanan
    const newOrder = await prisma.order.create({
      data: {
        waiterId: waiter.id,
        tableNumber: Number(tableNumber),
        orderItems: {
          create: orderItems.map((item: any) => ({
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

    // Simpan info customer dan payment method di report sebagai temporary storage
    await prisma.report.create({
      data: {
        type: 'customer_order_info',
        content: JSON.stringify({
          orderId: newOrder.id,
          customerName: customerName || null,
          paymentMethod: 'cashless',
          selectedBank: selectedBank || 'bca',
          tableNumber: Number(tableNumber),
          timestamp: new Date().toISOString(),
          autoPayment: true // Marking as auto-paid for online orders
        })
      }
    });

    return NextResponse.json({ 
      success: true, 
      order: newOrder,
      message: `Pesanan atas nama ${customerName || 'Customer'} berhasil dibuat dengan pembayaran ${selectedBank?.toUpperCase() || 'BCA'}`
    });
  } catch (error) {
    console.error("Error creating customer order:", error);
    return NextResponse.json({ 
      error: "Failed to create order", 
      details: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 });
  }
}
