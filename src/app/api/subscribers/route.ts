import { NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export async function GET() {
  const db = await openDb();
  const subs = await db.all('SELECT * FROM subscribers ORDER BY due_date ASC');
  return NextResponse.json(subs);
}

export async function POST(request: Request) {
  const data = await request.json();
  const { name, phone, payment_status, due_date, price } = data;
  const db = await openDb();
  const result = await db.run(
    'INSERT INTO subscribers (name, phone, payment_status, due_date, price) VALUES (?, ?, ?, ?, ?)',
    [name, phone, payment_status, due_date, price || 0]
  );
  return NextResponse.json({ id: result.lastID });
}

export async function PUT(request: Request) {
  const data = await request.json();
  const db = await openDb();
  
  if (data.name && data.phone && data.due_date) {
    // Full edit
    await db.run(
      'UPDATE subscribers SET name = ?, phone = ?, due_date = ?, price = ? WHERE id = ?',
      [data.name, data.phone, data.due_date, data.price || 0, data.id]
    );
  } else if (data.payment_status) {
    // Payment status update
    if (data.payment_status === 'paid') {
      const today = new Date().toISOString().split('T')[0];
      await db.run('UPDATE subscribers SET payment_status = ?, last_payment_date = ? WHERE id = ?', [data.payment_status, today, data.id]);
    } else {
      await db.run('UPDATE subscribers SET payment_status = ?, last_payment_date = NULL WHERE id = ?', [data.payment_status, data.id]);
    }
  }

  return NextResponse.json({ success: true });
}
