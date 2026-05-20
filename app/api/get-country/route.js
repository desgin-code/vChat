// app/api/get-country/route.js
import { NextResponse } from 'next/server';
import { headers } from 'next/headers';

export async function GET() {
  const headerList = headers();
  const country = headerList.get('x-user-country') || 'US';
  return NextResponse.json({ country });
}
