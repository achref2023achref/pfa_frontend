import { NextResponse, NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  // If no token, redirect to login
  if (!token) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = '/';
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

// Protect all routes except login, signup, and API
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/mesconges/:path*',
    '/demande_conge/:path*',
    '/demande_generale/:path*',
    '/mes_demandes_generales/:path*',
    '/liste_demandes_generales/:path*',
    '/listecongechef/:path*',
    '/listecongerh/:path*',
    '/liste_users/:path*',
  ],
};
