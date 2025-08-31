import { prisma } from '../../../../../lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/customer/info?orderId=X - Ambil info customer untuk order tertentu
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get('orderId');
    
    if (!orderId) {
      return NextResponse.json({ error: "orderId required" }, { status: 400 });
    }

    // Cari customer info di report table
    const customerReport = await prisma.report.findFirst({
      where: {
        type: 'customer_order_info',
        content: {
          contains: `"orderId":${orderId}`
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    if (!customerReport) {
      return NextResponse.json({ 
        customerName: null, 
        paymentMethod: 'cash',
        found: false 
      });
    }

    const customerInfo = JSON.parse(customerReport.content);
    
    return NextResponse.json({
      customerName: customerInfo.customerName,
      paymentMethod: customerInfo.paymentMethod,
      selectedBank: customerInfo.selectedBank,
      tableNumber: customerInfo.tableNumber,
      timestamp: customerInfo.timestamp,
      autoPayment: customerInfo.autoPayment || false,
      found: true
    });
  } catch (error) {
    console.error("Error fetching customer info:", error);
    return NextResponse.json({ 
      error: "Failed to fetch customer info", 
      details: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 });
  }
}
