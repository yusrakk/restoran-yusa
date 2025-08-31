import { prisma } from '../../../../../lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/report/transactions
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || 'today';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let whereClause: any = {};
    let startDateTime: Date;
    let endDateTime: Date;

    const now = new Date();
    
    // Set date ranges based on period
    switch (period) {
      case 'today':
        startDateTime = new Date(now.setHours(0, 0, 0, 0));
        endDateTime = new Date(now.setHours(23, 59, 59, 999));
        break;
      case 'yesterday':
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        startDateTime = new Date(yesterday.setHours(0, 0, 0, 0));
        endDateTime = new Date(yesterday.setHours(23, 59, 59, 999));
        break;
      case 'week':
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startDateTime = new Date(startOfWeek.setHours(0, 0, 0, 0));
        endDateTime = new Date(now.setHours(23, 59, 59, 999));
        break;
      case 'month':
        startDateTime = new Date(now.getFullYear(), now.getMonth(), 1);
        endDateTime = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        break;
      case 'year':
        startDateTime = new Date(now.getFullYear(), 0, 1);
        endDateTime = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
        break;
      case 'custom':
        if (startDate && endDate) {
          startDateTime = new Date(startDate + 'T00:00:00.000Z');
          endDateTime = new Date(endDate + 'T23:59:59.999Z');
        } else {
          startDateTime = new Date(now.getFullYear(), now.getMonth(), 1);
          endDateTime = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        }
        break;
      default:
        startDateTime = new Date(now.setHours(0, 0, 0, 0));
        endDateTime = new Date(now.setHours(23, 59, 59, 999));
    }

    whereClause.paidAt = {
      gte: startDateTime,
      lte: endDateTime,
    };

    // Fetch transactions with related data
    const transactions = await prisma.payment.findMany({
      where: whereClause,
      include: {
        order: {
          include: {
            waiter: {
              select: { id: true, name: true, role: true }
            },
            orderItems: {
              include: {
                menu: {
                  select: { id: true, name: true, price: true }
                }
              }
            }
          }
        },
        cashier: {
          select: { id: true, name: true, role: true }
        }
      },
      orderBy: {
        paidAt: 'desc'
      }
    });

    // Calculate statistics
    const totalTransactions = transactions.length;
    const totalRevenue = transactions.reduce((sum, t) => sum + t.totalPrice, 0);
    const averageTransaction = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

    // Calculate today's stats
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const todayTransactions = await prisma.payment.count({
      where: {
        paidAt: { gte: todayStart, lte: todayEnd }
      }
    });

    const todayRevenue = await prisma.payment.aggregate({
      where: {
        paidAt: { gte: todayStart, lte: todayEnd }
      },
      _sum: { totalPrice: true }
    });

    // Calculate month stats
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const monthTransactions = await prisma.payment.count({
      where: {
        paidAt: { gte: monthStart, lte: monthEnd }
      }
    });

    const monthRevenue = await prisma.payment.aggregate({
      where: {
        paidAt: { gte: monthStart, lte: monthEnd }
      },
      _sum: { totalPrice: true }
    });

    // Calculate year stats
    const yearStart = new Date(now.getFullYear(), 0, 1);
    const yearEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);

    const yearTransactions = await prisma.payment.count({
      where: {
        paidAt: { gte: yearStart, lte: yearEnd }
      }
    });

    const yearRevenue = await prisma.payment.aggregate({
      where: {
        paidAt: { gte: yearStart, lte: yearEnd }
      },
      _sum: { totalPrice: true }
    });

    const stats = {
      totalTransactions,
      totalRevenue,
      averageTransaction,
      todayTransactions,
      monthTransactions,
      yearTransactions,
      todayRevenue: todayRevenue._sum.totalPrice || 0,
      monthRevenue: monthRevenue._sum.totalPrice || 0,
      yearRevenue: yearRevenue._sum.totalPrice || 0,
    };

    return NextResponse.json({
      transactions,
      stats,
      period,
      dateRange: {
        start: startDateTime.toISOString(),
        end: endDateTime.toISOString()
      }
    });

  } catch (error) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
