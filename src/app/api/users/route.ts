import { prisma } from '../../../../lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/users
export async function GET() {
  const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, createdAt: true } });
  return NextResponse.json(users);
}

// POST /api/users
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, email, password, role } = body;
  if (!name || !email || !password || !role) {
    return NextResponse.json({ error: 'Name, email, password, and role required' }, { status: 400 });
  }
  // Hash password sebelum simpan
  const bcrypt = require('bcryptjs');
  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: hashed, role },
  });
  // Jangan kirim password ke client
  const { password: _, ...userData } = user;
  return NextResponse.json(userData);
}
