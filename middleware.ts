import { NextResponse, type NextRequest } from 'next/server'

const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
const hasValidClerk = !!clerkKey && clerkKey.startsWith('pk_') && clerkKey.length > 20 && !clerkKey.includes('...')

export default async function middleware(request: NextRequest) {
  if (!hasValidClerk) {
    return NextResponse.next()
  }

  // Dynamically import Clerk only when a valid key is present
  const { clerkMiddleware, createRouteMatcher } = await import('@clerk/nextjs/server')

  const isPublicRoute = createRouteMatcher([
    '/login(.*)',
    '/sign-in(.*)',
    '/sign-up(.*)',
    '/api/(.*)',
  ])

  return clerkMiddleware(async (auth, req) => {
    if (!isPublicRoute(req)) {
      const { userId } = await auth()

      if (!userId) {
        const signInUrl = new URL('/sign-in', req.url)
        signInUrl.searchParams.set('redirect_url', req.url)
        return NextResponse.redirect(signInUrl)
      }
    }
  })(request, {} as any)
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
