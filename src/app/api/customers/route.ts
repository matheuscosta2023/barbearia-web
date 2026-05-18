import { NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const db = await openDb();
  
  let customers;
  if (q) {
    customers = await db.all(
      'SELECT * FROM customers WHERE name LIKE ? OR phone LIKE ? ORDER BY name ASC LIMIT 10',
      [`%${q}%`, `%${q}%`]
    );
  } else {
    customers = await db.all('SELECT * FROM customers ORDER BY name ASC LIMIT 20');
  }
  
  return NextResponse.json(customers);
}
