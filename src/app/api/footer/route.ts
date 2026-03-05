import { NextResponse } from 'next/server';

export async function GET() {
  const footer = {
    storeName: "EstetikKart",
    facebook: "https://facebook.com/estetikkart",
    instagram: "https://instagram.com/estetikkart",
    youtube: "https://youtube.com/estetikkart",
    tiktok: "https://tiktok.com/@estetikkart"
  };
  return NextResponse.json({ success: true, footer });
}
