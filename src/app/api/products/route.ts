import { NextResponse } from 'next/server';

export async function GET() {
  // In a real app, this would fetch from MySQL
  const products = [
    { id: 1, name: "Vase Keramik Estetik", price: 150000, stock: 12, imageUrl: "https://picsum.photos/seed/201/600/600", description: "Vase keramik putih dengan tekstur matte yang elegan." },
    { id: 2, name: "Lampu Meja Modern", price: 299000, stock: 5, imageUrl: "https://picsum.photos/seed/202/600/600", description: "Lampu meja dengan desain minimalis dan cahaya hangat." },
    { id: 3, name: "Cangkir Kopi Estetik", price: 45000, stock: 20, imageUrl: "https://picsum.photos/seed/203/600/600", description: "Cangkir keramik handmade untuk menemani pagi Anda." },
    { id: 4, name: "Selimut Rajut Lembut", price: 350000, stock: 8, imageUrl: "https://picsum.photos/seed/204/600/600", description: "Selimut rajut hangat dan estetik untuk dekorasi kamar." },
    { id: 5, name: "Tanaman Hias Monstera", price: 125000, stock: 15, imageUrl: "https://picsum.photos/seed/205/600/600", description: "Tanaman Monstera asli dengan pot terakota." },
    { id: 6, name: "Jam Dinding Kayu", price: 180000, stock: 4, imageUrl: "https://picsum.photos/seed/206/600/600", description: "Jam dinding dari kayu oak asli dengan mesin senyap." }
  ];
  return NextResponse.json({ success: true, products });
}
