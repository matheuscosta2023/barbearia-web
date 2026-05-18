import { NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export async function GET() {
  const db = await openDb();
  const settings = await db.get('SELECT * FROM settings LIMIT 1');
  return NextResponse.json(settings || {});
}

export async function PUT(request: Request) {
  const data = await request.json();
  const { business_start, business_end, lunch_start, lunch_end } = data;
  const db = await openDb();
  await db.run(
    'UPDATE settings SET business_start = ?, business_end = ?, lunch_start = ?, lunch_end = ? WHERE id = (SELECT id FROM settings LIMIT 1)',
    [business_start, business_end, lunch_start, lunch_end]
  );
  return NextResponse.json({ success: true });
}
