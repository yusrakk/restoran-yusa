import { prisma } from '../../../../lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/report
export async function GET() {
  const reports = await prisma.report.findMany();
  return NextResponse.json(reports);
}

// POST /api/report
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { type, content } = body;
  if (!type || !content) {
    return NextResponse.json({ error: 'type and content required' }, { status: 400 });
  }
  const newReport = await prisma.report.create({
    data: { type, content },
  });
  return NextResponse.json(newReport);
}
