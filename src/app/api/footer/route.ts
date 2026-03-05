
import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  try {
    const [rows] = await pool.query('SELECT * FROM footer LIMIT 1');
    const footer = Array.isArray(rows) && rows.length > 0 ? rows[0] : {
      storeName: "EstetikKart",
      facebook: "#",
      instagram: "#",
      youtube: "#",
      tiktok: "#"
    };
    return NextResponse.json({ success: true, footer });
  } catch (error) {
    console.error('Database Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch footer info' }, { status: 500 });
  }
}
