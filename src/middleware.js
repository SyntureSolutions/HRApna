// src/middleware.js
import { NextResponse } from 'next/server';

// Public routes
const publicRoutes = ['/login', '/auth/register'];

// Role-based protected routes
const protectedRoutes = [
  { path: '/dashboard', roles: ['admin', 'employee', 'hr', 'supervisor'] },
  { path: '/dashboard/payroll', roles: ['admin'] },
  { path: '/dashboard/tasks', roles: ['employee'] },
];

// Lightweight JWT decoder compatible with Next.js Edge Runtime (no Node.js crypto dependencies)
function decodeJwt(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1];
    // Decode base64Url safely in JavaScript
    const decodedPayload = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decodedPayload);
  } catch (error) {
    console.error('Failed to decode JWT token in middleware:', error);
    return null;
  }
}

export function middleware(req) {
  const { pathname } = req.nextUrl;

  // Allow public routes
  if (publicRoutes.some(route => pathname.startsWith(route))) {
    console.log(`Middleware: Allowing public route: ${pathname}`);
    return NextResponse.next();
  }

  // Find protected route config
  const routeConfig = protectedRoutes.find(route =>
    pathname.startsWith(route.path)
  );

  if (!routeConfig) return NextResponse.next(); // Route not protected

  // Check for token in cookies
  const token = req.cookies.get('authToken')?.value;

  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('message', 'Please login first');
    return NextResponse.redirect(url);
  }

  const decoded = decodeJwt(token);

  if (!decoded) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('message', 'Session expired. Please login again.');
    return NextResponse.redirect(url);
  }

  // Role-based access check
  if (!routeConfig.roles.includes(decoded.role)) {
    const url = req.nextUrl.clone();
    url.pathname = '/unauthorized';
    url.searchParams.set('message', 'You do not have access to this page');
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

// Apply middleware to all routes except static & API
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api).*)'],
};
