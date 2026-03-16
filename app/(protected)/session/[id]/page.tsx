'use client'

import { useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useSessionStore } from '@/stores/session.store'
import { DashboardPage } from '@/views/DashboardPage'

export default function SessionRoute() {
  const params = useParams<{ id: string }>()
  const setActiveSession = useSessionStore((s) => s.setActiveSession)

  useEffect(() => {
    if (params.id) {
      setActiveSession(params.id)
    }
  }, [params.id, setActiveSession])

  return <DashboardPage />
}
