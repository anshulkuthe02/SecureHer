'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { isLoggedIn } from '@/lib/auth'

export default function Home() {
  const router = useRouter()
  useEffect(() => {
    router.replace(isLoggedIn() ? '/dashboard' : '/register')
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-100 to-purple-200">
      <Loader2 className="animate-spin h-8 w-8 text-pink-600" aria-label="Loading" />
    </div>
  )
}
