import { NextResponse } from 'next/server';
import { openDb, initDb } from '@/lib/db';

export async function GET() {
  try {
    await initDb();
    const db = await openDb();
    const barbers = await db.all('SELECT * FROM barbers ORDER BY name ASC');
    return NextResponse.json(barbers);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { name, email, phone } = await request.json();
    const db = await openDb();
    const result = await db.run(
      'INSERT INTO barbers (name, email, phone) VALUES (?, ?, ?)',
      [name, email, phone]
    );
    return NextResponse.json({ id: result.lastID, name, email, phone });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
