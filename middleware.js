import { NextResponse } from 'next/server'

// Protect every /admin route (except the login page) at the edge.
// Full session validation happens in the API layer; this only gates the UI.
export function middleware(request) {
  const { pathname, search } = request.nextUrl
  const session = request.cookies.get('wg_session')?.value

  if (pathname === '/admin/login') {
    if (session) return NextResponse.redirect(new URL('/admin', request.url))
    return NextResponse.next()
  }

  if (!session) {
    const url = new URL('/admin/login', request.url)
    url.searchParams.set('next', pathname + (search || ''))
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
}
