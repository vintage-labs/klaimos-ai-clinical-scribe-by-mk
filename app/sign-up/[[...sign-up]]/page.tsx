'use client'

import { SignUp } from '@clerk/nextjs'
import { Logo } from '@/components/brand'

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center gap-8 rounded-2xl border border-slate-200 bg-white px-10 py-12 shadow-xl shadow-slate-200/60">
          <Logo size="lg" />
          <SignUp
            appearance={{
              elements: {
                rootBox: 'w-full',
                card: 'shadow-none p-0 w-full',
              },
            }}
          />
        </div>
      </div>
    </div>
  )
}
