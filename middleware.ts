import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  const { response, user } = await updateSession(request)

  const { pathname } = request.nextUrl

  const isProtectedDashboard = pathname.startsWith('/dashboard')
  const isProtectedAdmin = pathname.startsWith('/admin')
  const isAuthPage =
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/reset-password'

  // Redirect unauthenticated users away from protected routes
  if (!user && (isProtectedDashboard || isProtectedAdmin)) {
    const loginUrl = new URL('/login', request.url)
    return NextResponse.redirect(loginUrl)
  }

  // Redirect authenticated users away from auth pages
  if (user && isAuthPage) {
    const dashboardUrl = new URL('/dashboard', request.url)
    return NextResponse.redirect(dashboardUrl)
  }

  // Redirect non-admin users away from admin routes
  if (user && isProtectedAdmin) {
    const isAdmin = user.user_metadata?.role === 'admin'
    if (!isAdmin) {
      const dashboardUrl = new URL('/dashboard', request.url)
      return NextResponse.redirect(dashboardUrl)
    }
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
