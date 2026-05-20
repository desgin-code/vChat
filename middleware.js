// middleware.js
import { NextResponse } from 'next/server';

export function middleware(request) {
  // Get country code from Vercel's geolocation object (default to 'US')
  const country = request.geo?.country || 'US';

  const response = NextResponse.next();
  // Set a custom header so the API and Client can read it
  response.headers.set('x-user-country', country);
  
  return response;
}

// Only run middleware on the login page and API to save resources
export const config = {
  matcher: ['/', '/api/get-country'],
};
