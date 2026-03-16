import { useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useAuthStore } from '@/stores/auth.store'
import { featureFlags } from '@/config/feature-flags'
import { supabase } from '@/lib/supabase'
import type { User } from '@/types'

/**
 * Syncs Clerk's authenticated user into the Zustand auth store.
 * Also upserts the user into Supabase when useSupabase flag is enabled.
 */
export function useClerkSync() {
  const { isSignedIn, user: clerkUser } = useUser()
  const setUser = useAuthStore((s) => s.setUser)
  const clearUser = useAuthStore((s) => s.clearUser)

  useEffect(() => {
    if (isSignedIn && clerkUser) {
      const appUser: User = {
        id: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress ?? '',
        firstName: clerkUser.firstName ?? 'User',
        lastName: clerkUser.lastName ?? '',
        role: 'clinician',
        specialty: 'general-practice',
        avatar: clerkUser.imageUrl,
        preferences: {
          defaultVoice: 'goldilocks',
          defaultQuality: 'best',
          aiEngine: 'gpt-4',
          language: 'en',
          region: 'us',
          autoSave: true,
          keyboardShortcuts: true,
        },
        createdAt: clerkUser.createdAt?.toISOString() ?? new Date().toISOString(),
      }
      setUser(appUser)

      // Upsert user in Supabase
      if (featureFlags.useSupabase) {
        supabase
          .from('users')
          .upsert({
            id: appUser.id,
            email: appUser.email,
            first_name: appUser.firstName,
            last_name: appUser.lastName,
            role: appUser.role,
            specialty: appUser.specialty,
            avatar: appUser.avatar,
            preferences: appUser.preferences,
          }, { onConflict: 'id' })
          .then(({ error }) => {
            if (error) console.warn('Supabase user upsert failed:', error)
          })
      }
    } else if (!isSignedIn) {
      clearUser()
    }
  }, [isSignedIn, clerkUser, setUser, clearUser])
}
