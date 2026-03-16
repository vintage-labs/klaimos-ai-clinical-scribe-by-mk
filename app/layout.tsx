import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import '@/styles/globals.css'

const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
const hasValidClerk = !!clerkKey && clerkKey.startsWith('pk_') && clerkKey.length > 20 && !clerkKey.includes('...')

export const metadata: Metadata = {
  title: 'Klaimos.ai - AI Clinical Scribe & Claims Partner',
  description: 'AI-powered clinical documentation and medical coding platform',
  icons: {
    icon: '/favicon.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const content = (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  )

  if (!hasValidClerk) return content

  return <ClerkProvider>{content}</ClerkProvider>
}
