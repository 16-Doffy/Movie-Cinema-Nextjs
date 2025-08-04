import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Detect mobile devices based on user agent
function isMobileDevice(userAgent: string): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
}

export function middleware(request: NextRequest) {
  // Get user agent
  const userAgent = request.headers.get('user-agent') || '';
  const isMobile = isMobileDevice(userAgent);
  const url = request.nextUrl.clone();
  const { pathname } = url;

  // Skip middleware for API routes, static files, mobile routes, and result pages
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.startsWith('/mobile') ||
    pathname.startsWith('/booking/result') || // Skip result pages
    pathname.includes('.') // Skip files with extensions (.js, .css, etc.)
  ) {
    return NextResponse.next();
  }

  // Redirect mobile users to mobile version ONLY for booking-related routes
  if (isMobile) {
    // For booking routes only - No home page redirection
    if (pathname === '/booking') {
      url.pathname = '/mobile/movies';
      return NextResponse.redirect(url);
    } else if (pathname.startsWith('/booking/schedule')) {
      // Extract movieId from query params
      const movieId = url.searchParams.get('movieId');
      if (movieId) {
        url.pathname = `/mobile/schedules/${movieId}`;
        return NextResponse.redirect(url);
      }
    } else if (pathname === '/seat') {
      // Extract scheduleId from query params
      const scheduleId = url.searchParams.get('scheduleId');
      if (scheduleId) {
        url.pathname = `/mobile/seats/${scheduleId}`;
        return NextResponse.redirect(url);
      }
    }
    
    // For payment route (only when related to booking)
    else if (pathname === '/payment') {
      const scheduleId = url.searchParams.get('scheduleId');
      if (scheduleId) {
        url.pathname = `/mobile/payment`;
        // Keep the query parameters
        return NextResponse.redirect(url);
      }
    }
  }

  return NextResponse.next();
}

// Configure matcher to run middleware only on specific paths
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
}; 