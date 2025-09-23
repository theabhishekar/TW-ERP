import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-secret-key'
);

async function verifyJWTOnly(
  token: string
): Promise<{ userId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return { userId: payload.userId as string };
  } catch {
    return null;
  }
}

const protectedRoutes = [
  '/admin',
  '/internal',
  '/client',
  '/dashboard',
  '/crm-intake',
  '/services',
  '/fabrication-form',
  '/product-development-form'
];

const authRoutes = ['/auth/sign-in', '/auth/sign-up'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get('session')?.value;

  // Check if route is protected
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  // If user is on auth route and has valid session, redirect to dashboard
  if (isAuthRoute && sessionToken) {
    const session = await verifyJWTOnly(sessionToken);
    if (session) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  // If route is protected and no valid session, redirect to sign in
  if (isProtectedRoute) {
    if (!sessionToken) {
      return NextResponse.redirect(new URL('/auth/sign-in', request.url));
    }

    const session = await verifyJWTOnly(sessionToken);
    if (!session) {
      return NextResponse.redirect(new URL('/auth/sign-in', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)'
  ]
};
