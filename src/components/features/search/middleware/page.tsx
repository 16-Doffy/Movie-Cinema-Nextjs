// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('access_token');
  const pathname = request.nextUrl.pathname;
  const protectedPaths = ['/booking'];

  if (!token && protectedPaths.some(path => pathname.startsWith(path))) {
    const response = NextResponse.redirect(new URL('/booking', request.url));
    
    // Lưu thông tin vào cookies thay vì URL params
    response.cookies.set({
      name: 'login_redirect',
      value: pathname,
      path: '/',
      maxAge: 60 * 5, // 5 phút
    });
    
    response.cookies.set({
      name: 'login_message',
      value: 'you should login to access this page',
      path: '/',
      maxAge: 60 * 5,
    });

    return response;
  }

  return NextResponse.next();
}