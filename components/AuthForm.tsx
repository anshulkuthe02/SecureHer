'use client'

import { useState } from 'react'
import { Eye, EyeOff, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { login, register, resetLocalData } from '@/lib/auth'

const inputCls =
  'mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm shadow-sm placeholder-gray-400 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500'

export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register'
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email') ?? '')
    const password = String(f.get('password') ?? '')
    const res = isRegister
      ? await register({ name: String(f.get('name') ?? '').trim(), email, mobile: String(f.get('mobile') ?? '').trim() }, password)
      : await login(email, password)
    setBusy(false)
    if (res.ok) router.push('/dashboard')
    else setError(res.error)
  }

  const handleReset = async () => {
    if (!confirm('This deletes the account, emergency contacts and recordings saved on THIS device. Continue?')) return
    await resetLocalData()
    router.push('/register')
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-pink-100 to-purple-200 p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8 space-y-6 animate-fade-in-up">
        <div className="flex flex-col items-center gap-2">
          <ShieldCheck className="h-10 w-10 text-pink-600" aria-hidden />
          <h1 className="text-3xl font-bold text-center text-pink-600">{isRegister ? 'Register' : 'Login'}</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
                <input type="text" id="name" name="name" required autoComplete="name" className={inputCls} />
              </div>
              <div>
                <label htmlFor="mobile" className="block text-sm font-medium text-gray-700">Mobile Number</label>
                <input type="tel" id="mobile" name="mobile" required autoComplete="tel" className={inputCls} />
              </div>
            </>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" id="email" name="email" required autoComplete="email" className={inputCls} />
          </div>
          <div className="relative">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              name="password"
              required
              minLength={isRegister ? 6 : undefined}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              className={inputCls}
            />
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute bottom-0 right-0 h-[38px] pr-3 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-5 w-5 text-gray-500" /> : <Eye className="h-5 w-5 text-gray-500" />}
            </button>
          </div>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full flex justify-center py-2 px-4 rounded-md shadow-sm text-sm font-medium text-white bg-pink-600 hover:bg-pink-700 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 transition"
          >
            {busy ? 'Please wait…' : isRegister ? 'Register' : 'Login'}
          </button>
        </form>
        <div className="text-center space-y-2">
          <Link
            href={isRegister ? '/login' : '/register'}
            className="block font-medium text-pink-600 hover:text-pink-500 transition"
          >
            {isRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
          </Link>
          {!isRegister && (
            <button type="button" onClick={handleReset} className="text-xs text-gray-500 hover:text-gray-700 underline">
              Forgot password? Reset this device
            </button>
          )}
        </div>
        <p className="text-xs text-gray-500 text-center">
          Your account and data are stored only on this device. In danger, call 112.
        </p>
      </div>
    </div>
  )
}
