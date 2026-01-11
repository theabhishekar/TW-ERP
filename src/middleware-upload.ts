// @ts-nocheck
import { NextRequest } from 'next/server';

// Middleware to handle large file uploads
export async function middleware(request: NextRequest) {
  // Skip middleware for non-API routes
  if (!request.nextUrl.pathname.startsWith('/api/')) {
    return;
  }

  // Check if this is a file upload API route
  const uploadRoutes = [
    '/api/send-fab-pro-email',
    '/api/orders/multi-part',
    '/api/upload'
  ];

  const isUploadRoute = uploadRoutes.some((route) =>
    request.nextUrl.pathname.startsWith(route)
  );

  if (isUploadRoute) {
    // Add headers to handle large requests
    const headers = new Headers(request.headers);
    headers.set('x-middleware-override-headers', 'content-length');

    // Set a larger timeout for file upload routes
    headers.set('x-vercel-timeout', '300'); // 5 minutes
  }
}

export const config = {
  matcher: [
    '/api/send-fab-pro-email/:path*',
    '/api/orders/multi-part/:path*',
    '/api/upload/:path*'
  ]
};
