import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();
  const orderId = 'EST-' + Date.now();
  
  // In a real app, this would initiate a transaction with Midtrans
  return NextResponse.json({ 
    success: true, 
    orderId, 
    snapToken: 'MOCK_TOKEN_' + Math.random().toString(36).substring(7) 
  });
}
