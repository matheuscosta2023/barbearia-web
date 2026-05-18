import { NextResponse } from 'next/server';
import { openDb, initDb } from '@/lib/db';

export async function GET(request: Request) {
  try {
    await initDb();
    
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const db = await openDb();
    
    // --- Manual finances ---
    let financesQuery = 'SELECT *, "manual" as source FROM finances';
    let params: any[] = [];
    
    if (startDate && endDate) {
        financesQuery += ' WHERE date >= ? AND date <= ?';
        params.push(startDate, endDate + 'T23:59:59.999Z');
    } else if (startDate) {
        financesQuery += ' WHERE date >= ?';
        params.push(startDate);
    } else if (endDate) {
        financesQuery += ' WHERE date <= ?';
        params.push(endDate + 'T23:59:59.999Z');
    }
    financesQuery += ' ORDER BY id DESC';
    
    const finances = await db.all(financesQuery, params);

    // --- Paid bookings ---
    let bookingsQuery = `
      SELECT b.id as booking_id, b.payment_date, s.price as amount, s.name as serviceName, c.name as customerName
      FROM bookings b 
      JOIN services s ON b.serviceId = s.id 
      LEFT JOIN customers c ON b.customerId = c.id
      WHERE b.payment_status = 'paid' AND b.payment_date IS NOT NULL
    `;
    let bookingParams: any[] = [];
    
    if (startDate && endDate) {
        bookingsQuery += ' AND b.payment_date >= ? AND b.payment_date <= ?';
        bookingParams.push(startDate, endDate + 'T23:59:59.999Z');
    } else if (startDate) {
        bookingsQuery += ' AND b.payment_date >= ?';
        bookingParams.push(startDate);
    } else if (endDate) {
        bookingsQuery += ' AND b.payment_date <= ?';
        bookingParams.push(endDate + 'T23:59:59.999Z');
    }
    
    const paidBookings = await db.all(bookingsQuery, bookingParams);

    // --- Paid subscribers ---
    let subsQuery = `SELECT id as sub_id, name, price as amount, last_payment_date FROM subscribers WHERE payment_status = 'paid' AND last_payment_date IS NOT NULL AND price > 0`;
    let subsParams: any[] = [];

    if (startDate && endDate) {
        subsQuery += ' AND last_payment_date >= ? AND last_payment_date <= ?';
        subsParams.push(startDate, endDate + 'T23:59:59.999Z');
    } else if (startDate) {
        subsQuery += ' AND last_payment_date >= ?';
        subsParams.push(startDate);
    } else if (endDate) {
        subsQuery += ' AND last_payment_date <= ?';
        subsParams.push(endDate + 'T23:59:59.999Z');
    }

    const paidSubs = await db.all(subsQuery, subsParams);

    // --- Build unified history ---
    const allHistory: any[] = [];

    for (const f of finances) {
      allHistory.push({
        id: f.id,
        type: f.type,
        amount: f.amount,
        description: f.description,
        date: f.date,
        source: 'manual'
      });
    }

    for (const b of paidBookings) {
      allHistory.push({
        id: `bkg-${b.booking_id}`,
        type: 'revenue',
        amount: b.amount,
        description: `Agendamento: ${b.customerName || 'Cliente'} - ${b.serviceName}`,
        date: b.payment_date,
        source: 'booking'
      });
    }

    for (const s of paidSubs) {
      allHistory.push({
        id: `sub-${s.sub_id}`,
        type: 'revenue',
        amount: s.amount,
        description: `Mensalidade: ${s.name}`,
        date: s.last_payment_date,
        source: 'subscriber'
      });
    }

    // Sort by date descending
    allHistory.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    // Calculate summary
    let totalRevenue = 0;
    let totalExpense = 0;
    for (const item of allHistory) {
      if (item.type === 'revenue') totalRevenue += item.amount;
      if (item.type === 'expense') totalExpense += item.amount;
    }
    
    return NextResponse.json({
      history: allHistory,
      summary: {
        revenue: totalRevenue,
        expense: totalExpense,
        balance: totalRevenue - totalExpense
      }
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { type, amount, description, date } = await request.json();
    const db = await openDb();
    const result = await db.run(
      'INSERT INTO finances (type, amount, description, date) VALUES (?, ?, ?, ?)',
      [type, amount, description, date || new Date().toISOString()]
    );
    return NextResponse.json({ id: result.lastID, type, amount, description, date });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { id, type, amount, description, date } = await request.json();
    const db = await openDb();
    await db.run(
      'UPDATE finances SET type = ?, amount = ?, description = ?, date = ? WHERE id = ?',
      [type, amount, description, date, id]
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
