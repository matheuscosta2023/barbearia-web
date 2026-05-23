import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import fs from 'fs';

let dbPromise: ReturnType<typeof open> | null = null;

export async function openDb() {
  if (!dbPromise) {
    const dbPath = process.env.DATABASE_PATH ?? path.join(process.cwd(), 'barbearia.db');
    const dbDir = path.dirname(dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    dbPromise = open({
      filename: dbPath,
      driver: sqlite3.Database
    });
  }
  return dbPromise;
}

export async function initDb() {
  const db = await openDb();
  await db.exec(`
    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      duration INTEGER NOT NULL,
      description TEXT
    );
    CREATE TABLE IF NOT EXISTS barbers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT
    );
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      cpf TEXT
    );
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customerId INTEGER,
      barberId INTEGER,
      serviceId INTEGER,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      payment_status TEXT DEFAULT 'pending',
      FOREIGN KEY (customerId) REFERENCES customers(id),
      FOREIGN KEY (barberId) REFERENCES barbers(id),
      FOREIGN KEY (serviceId) REFERENCES services(id)
    );
    CREATE TABLE IF NOT EXISTS finances (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      description TEXT,
      date TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      payment_status TEXT DEFAULT 'pending',
      due_date TEXT NOT NULL,
      last_payment_date TEXT,
      price REAL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      business_start TEXT NOT NULL,
      business_end TEXT NOT NULL,
      lunch_start TEXT NOT NULL,
      lunch_end TEXT NOT NULL
    );
  `);
  
  try {
    const tableInfoBookings = await db.all('PRAGMA table_info(bookings)');
    const hasPaymentStatus = tableInfoBookings.some((col: any) => col.name === 'payment_status');
    if (!hasPaymentStatus) {
      await db.exec('ALTER TABLE bookings ADD COLUMN payment_status TEXT DEFAULT "pending"');
    }
    const hasPaymentDate = tableInfoBookings.some((col: any) => col.name === 'payment_date');
    if (!hasPaymentDate) {
      await db.exec('ALTER TABLE bookings ADD COLUMN payment_date TEXT');
    }

    const tableInfoSubs = await db.all('PRAGMA table_info(subscribers)');
    const hasLastPaymentDate = tableInfoSubs.some((col: any) => col.name === 'last_payment_date');
    if (!hasLastPaymentDate) {
      await db.exec('ALTER TABLE subscribers ADD COLUMN last_payment_date TEXT');
    }
    const hasPrice = tableInfoSubs.some((col: any) => col.name === 'price');
    if (!hasPrice) {
      await db.exec('ALTER TABLE subscribers ADD COLUMN price REAL DEFAULT 0');
    }
  } catch (e) {
    console.error('Error altering tables', e);
  }
  
  // Seed some initial data if empty
  const count = await db.get('SELECT COUNT(*) as c FROM services');
  if (count.c === 0) {
    await db.exec(`
      INSERT INTO services (name, price, duration, description) VALUES 
      ('Corte Degradê', 45.00, 30, 'Corte moderno com degradê perfeito e navalha'),
      ('Barba Desenhada', 35.00, 20, 'Alinhamento, hidratação e toalha quente'),
      ('Corte + Barba', 70.00, 50, 'Pacote completo de cabelo e barba premium');
      
      INSERT INTO barbers (name, email, phone) VALUES 
      ('Matheus Costa', 'matheus@barbearia.com', '11999999999'),
      ('João Silva', 'joao@barbearia.com', '11888888888');
    `);
  }

  const settingsCount = await db.get('SELECT COUNT(*) as c FROM settings');
  if (settingsCount.c === 0) {
    await db.exec(`
      INSERT INTO settings (business_start, business_end, lunch_start, lunch_end) VALUES 
      ('09:00', '19:00', '12:00', '13:00');
    `);
  }
}
