import { NextResponse } from 'next/server';

export async function GET() {
  const contacts = [{
    phone: "+62 812 3456 7890",
    email: "halo@estetikkart.com",
    address: "Jl. Estetik No. 123, Jakarta Selatan, Indonesia",
    mapUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.255850917208!2d106.8246416!3d-6.2233261!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f3f3e1b73e5d%3A0x6b3b5e4c6b8a8b8!2sJakarta!5e0!3m2!1sen!2sid!4v1625000000000!5m2!1sen!2sid"
  }];
  return NextResponse.json({ success: true, contacts });
}
