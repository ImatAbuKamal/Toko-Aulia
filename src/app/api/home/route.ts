import { NextResponse } from 'next/server';

export async function GET() {
  const carousels = [
    { id: 1, title: "Koleksi Musim Semi", caption: "Dapatkan potongan hingga 50% untuk dekorasi musim semi.", imageUrl: "https://picsum.photos/seed/101/1200/400", link: "#products" },
    { id: 2, title: "Minimalist Living", caption: "Ubah ruang tamu Anda menjadi lebih tenang dan estetik.", imageUrl: "https://picsum.photos/seed/102/1200/400", link: "#about" }
  ];
  return NextResponse.json({ success: true, carousels });
}
