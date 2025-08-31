import { prisma } from '../../../../../lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/report/sales?type=monthly|yearly
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');

    if (type === 'monthly') {
      // Data penjualan per hari dalam bulan berjalan
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      const orders = await prisma.order.findMany({
        where: {
          createdAt: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
        include: {
          payment: true,
        },
      });

      // Group by day
      const dailySales: { [key: string]: number } = {};
      
      for (let d = 1; d <= endOfMonth.getDate(); d++) {
        const dateStr = `${d.toString().padStart(2, '0')}`;
        dailySales[dateStr] = 0;
      }

      orders.forEach(order => {
        if (order.payment) {
          const day = order.createdAt.getDate().toString().padStart(2, '0');
          dailySales[day] += order.payment.totalPrice;
        }
      });

      const result = Object.entries(dailySales).map(([date, total]) => ({
        date,
        total
      }));

      return NextResponse.json(result);

    } else if (type === 'yearly') {
      // Data penjualan per bulan dalam tahun berjalan
      const now = new Date();
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      const endOfYear = new Date(now.getFullYear(), 11, 31);

      const orders = await prisma.order.findMany({
        where: {
          createdAt: {
            gte: startOfYear,
            lte: endOfYear,
          },
        },
        include: {
          payment: true,
        },
      });

      // Group by month
      const monthlySales: { [key: string]: number } = {};
      const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
      ];

      months.forEach((month, index) => {
        monthlySales[month] = 0;
      });

      orders.forEach(order => {
        if (order.payment) {
          const monthIndex = order.createdAt.getMonth();
          const monthName = months[monthIndex];
          monthlySales[monthName] += order.payment.totalPrice;
        }
      });

      const result = Object.entries(monthlySales).map(([month, total]) => ({
        month,
        total
      }));

      return NextResponse.json(result);

    } else {
      return NextResponse.json(
        { error: 'Invalid type. Use "monthly" or "yearly"' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('Error fetching sales data:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
