import { NextResponse } from 'next/server';
import { openDb } from '@/lib/db';
import { google } from 'googleapis';
import path from 'path';
import fs from 'fs';

const CREDENTIALS_PATH = path.join(process.cwd(), 'credentials.json');

async function getGoogleCalendarAuth() {
  if (!fs.existsSync(CREDENTIALS_PATH)) return null;
  try {
    const auth = new google.auth.GoogleAuth({
      keyFile: CREDENTIALS_PATH,
      scopes: ['https://www.googleapis.com/auth/calendar.events'],
    });
    return auth;
  } catch (e) {
    console.error('Google Auth Error:', e);
    return null;
  }
}

function timeToMins(t: string) {
  if (!t) return 0;
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function minsToTime(m: number) {
  const h = Math.floor(m / 60).toString().padStart(2, '0');
  const mm = (m % 60).toString().padStart(2, '0');
  return `${h}:${mm}`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dateStr = searchParams.get('date'); 
  
  if (!dateStr) return NextResponse.json({ error: 'Date is required' }, { status: 400 });

  const db = await openDb();
  const settings = await db.get('SELECT * FROM settings LIMIT 1');
  if (!settings) return NextResponse.json({ slots: [] });

  const localBookings = await db.all('SELECT time FROM bookings WHERE date = ?', [dateStr]);
  const localOccupiedTimes = localBookings.map(b => b.time);

  const auth = await getGoogleCalendarAuth();
  if (auth) {
    try {
      const calendar = google.calendar({ version: 'v3', auth });
      const timeMin = new Date(`${dateStr}T00:00:00-03:00`).toISOString();
      const timeMax = new Date(`${dateStr}T23:59:59-03:00`).toISOString();
      
      const events = await calendar.events.list({
        calendarId: 'primary',
        timeMin,
        timeMax,
        singleEvents: true,
        orderBy: 'startTime',
      });
      
      const gEvents = events.data.items || [];
      gEvents.forEach(event => {
        if (event.start?.dateTime) {
          const t = new Date(event.start.dateTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
          if (!localOccupiedTimes.includes(t)) localOccupiedTimes.push(t);
        }
      });
    } catch (e) {
      console.log('Could not fetch from Google Calendar', e);
    }
  }

  const slots = [];
  const startMins = timeToMins(settings.business_start);
  const endMins = timeToMins(settings.business_end);
  const lunchStartMins = timeToMins(settings.lunch_start);
  const lunchEndMins = timeToMins(settings.lunch_end);

  for (let m = startMins; m < endMins; m += 30) {
    if (m >= lunchStartMins && m < lunchEndMins) continue;
    const timeStr = minsToTime(m);
    if (!localOccupiedTimes.includes(timeStr)) {
      slots.push(timeStr);
    }
  }

  return NextResponse.json({ slots });
}

export async function POST(request: Request) {
  const data = await request.json();
  const { date, time, customerName, customerPhone, serviceId } = data;

  const db = await openDb();
  
  let customer = await db.get('SELECT id FROM customers WHERE phone = ?', [customerPhone]);
  if (!customer) {
    const res = await db.run('INSERT INTO customers (name, phone) VALUES (?, ?)', [customerName, customerPhone]);
    customer = { id: res.lastID };
  }

  const bookingRes = await db.run(
    'INSERT INTO bookings (customerId, barberId, serviceId, date, time) VALUES (?, 1, ?, ?, ?)',
    [customer.id, serviceId, date, time]
  );

  const auth = await getGoogleCalendarAuth();
  if (auth) {
    try {
      const calendar = google.calendar({ version: 'v3', auth });
      const service = await db.get('SELECT * FROM services WHERE id = ?', [serviceId]);
      
      const startTime = new Date(`${date}T${time}:00-03:00`);
      const endTime = new Date(startTime.getTime() + (service?.duration || 30) * 60000);

      await calendar.events.insert({
        calendarId: 'primary',
        requestBody: {
          summary: `Barbearia: ${customerName} - ${service?.name || 'Serviço'}`,
          start: { dateTime: startTime.toISOString() },
          end: { dateTime: endTime.toISOString() },
        }
      });
    } catch (e) {
      console.log('Could not push to Google Calendar', e);
    }
  }

  return NextResponse.json({ success: true, bookingId: bookingRes.lastID });
}
