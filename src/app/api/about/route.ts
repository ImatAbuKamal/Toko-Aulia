import { NextResponse } from 'next/server';

export async function GET() {
  const abouts = [
    { title: "Visi Kami", content: "Menjadi penyedia kebutuhan dekorasi rumah paling estetik di Indonesia dengan harga terjangkau." },
    { title: "Kualitas Terbaik", content: "Setiap produk kami kurasi dengan teliti untuk memastikan kualitas dan estetika yang maksimal." },
    { title: "Layanan Pelanggan", content: "Tim kami siap membantu Anda 24/7 untuk mewujudkan rumah impian Anda." }
  ];
  return NextResponse.json({ success: true, abouts });
}
