import { NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export async function GET() {
  const db = await openDb();
  const bookings = await db.all(`
    SELECT b.*, c.name as customerName, c.phone as customerPhone, s.name as serviceName, ba.name as barberName
    FROM bookings b
    LEFT JOIN customers c ON b.customerId = c.id
    LEFT JOIN services s ON b.serviceId = s.id
    LEFT JOIN barbers ba ON b.barberId = ba.id
    ORDER BY b.date DESC, b.time DESC
  `);
  return NextResponse.json(bookings);
}

export async function POST(request: Request) {
  try {
    const { customerName, customerPhone, serviceId, barberId, date, time } = await request.json();
    const db = await openDb();

    // Buscar ou criar cliente
    let customer = await db.get('SELECT id FROM customers WHERE phone = ?', [customerPhone]);
    let customerId;
    
    if (customer) {
      customerId = customer.id;
    } else {
      const result = await db.run('INSERT INTO customers (name, phone) VALUES (?, ?)', [customerName, customerPhone]);
      customerId = result.lastID;
    }

    const result = await db.run(
      'INSERT INTO bookings (customerId, barberId, serviceId, date, time, status, payment_status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [customerId, barberId, serviceId, date, time, 'pending', 'pending']
    );

    return NextResponse.json({ id: result.lastID, success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const data = await request.json();
    const db = await openDb();
    
    if (data.serviceId && data.barberId && data.date && data.time) {
      // Full edit
      await db.run(
        'UPDATE bookings SET serviceId = ?, barberId = ?, date = ?, time = ? WHERE id = ?',
        [data.serviceId, data.barberId, data.date, data.time, data.id]
      );
    } else if (data.payment_status) {
      // Payment status update
      if (data.payment_status === 'paid') {
        const today = new Date().toISOString().split('T')[0];
        await db.run('UPDATE bookings SET payment_status = ?, payment_date = ? WHERE id = ?', [data.payment_status, today, data.id]);
      } else {
        await db.run('UPDATE bookings SET payment_status = ?, payment_date = NULL WHERE id = ?', [data.payment_status, data.id]);
      }
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
