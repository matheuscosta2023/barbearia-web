import { NextResponse } from 'next/server';
import { openDb, initDb } from '@/lib/db';

export async function GET() {
  try {
    await initDb();
    const db = await openDb();
    const services = await db.all('SELECT * FROM services ORDER BY name ASC');
    return NextResponse.json(services);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { name, price, duration, description } = await request.json();
    const db = await openDb();
    const result = await db.run(
      'INSERT INTO services (name, price, duration, description) VALUES (?, ?, ?, ?)',
      [name, price, duration, description]
    );
    return NextResponse.json({ id: result.lastID, name, price, duration, description });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { id, name, price, duration, description } = await request.json();
    const db = await openDb();
    await db.run(
      'UPDATE services SET name = ?, price = ?, duration = ?, description = ? WHERE id = ?',
      [name, price, duration, description, id]
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
