'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, Vibrate } from 'lucide-react'
import SupportBoxes from './SupportBoxes'
import Footer from './Footer'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/use-toast'
import { getUser } from '@/lib/auth'

const ContactForm = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      })
      if (!res.ok) throw new Error()
      toast({ title: 'Message received', description: 'Thanks for reaching out.' })
      setName('')
      setEmail('')
      setMessage('')
    } catch {
      toast({ variant: 'destructive', title: 'Could not send', description: 'Please try again later.' })
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
      <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={200} />
      <Textarea placeholder="Message" value={message} onChange={(e) => setMessage(e.target.value)} required maxLength={2000} />
      <Button type="submit" disabled={sending} className="w-full bg-pink-500 hover:bg-pink-600 text-white">
        {sending ? 'Sending…' : 'Send Message'}
      </Button>
    </form>
  )
}

type Props = {
  onTrigger: () => void
  shakeOn: boolean
  shakeSupported: boolean
  onToggleShake: () => void
}

const SOSAlert = ({ onTrigger, shakeOn, shakeSupported, onToggleShake }: Props) => {
  const [userName, setUserName] = useState('')

  useEffect(() => {
    setUserName(getUser()?.name ?? '')
  }, [])

  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h2 className="text-2xl font-bold text-gray-800 mb-8">Welcome back{userName ? `, ${userName}` : ''}</h2>
      <div className="relative">
        <div className="absolute inset-0 rounded-full animate-ping bg-red-500 opacity-25 pointer-events-none"></div>
        <div className="absolute inset-0 rounded-full animate-pulse bg-red-500 opacity-20 blur-xl pointer-events-none"></div>
        <button
          onClick={onTrigger}
          aria-label="Send SOS alert"
          className="relative w-48 h-48 rounded-full bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-red-300 shadow-[0_0_20px_rgba(239,68,68,0.6)] hover:shadow-[0_0_40px_rgba(239,68,68,0.8)]"
        >
          <div className="relative flex flex-col items-center justify-center z-10">
            <AlertTriangle size={64} className="mb-2" />
            <span className="text-2xl">SOS</span>
          </div>
        </button>
      </div>
      <p className="mt-8 text-center text-gray-600 max-w-md">
        Press the button to start an SOS. You get {5} seconds to cancel, then you can call 112, text your contacts your live
        location, and start recording.
      </p>

      <button
        onClick={onToggleShake}
        disabled={!shakeSupported}
        className="mt-4 inline-flex items-center gap-2 rounded-full border border-pink-300 bg-white px-4 py-2 text-sm text-pink-700 hover:bg-pink-50 disabled:opacity-50"
      >
        <Vibrate className="h-4 w-4" />
        {!shakeSupported ? 'Shake-to-SOS needs a phone with motion sensors' : shakeOn ? 'Shake-to-SOS: ON (tap to turn off)' : 'Shake-to-SOS: OFF (tap to turn on)'}
      </button>

      <SupportBoxes />

      <div className="mt-8 w-full max-w-4xl">
        <div className="flex flex-col md:flex-row justify-between items-start bg-pink-100 rounded-lg p-8">
          <div className="md:w-1/2 mb-8 md:mb-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="SecureHer Logo" className="w-24 h-24 object-contain mb-4" />
            <h3 className="text-2xl font-bold text-pink-600 mb-2">SecureHer</h3>
            <p className="text-gray-700 mb-4">
              SecureHer puts emergency calling, live-location sharing, evidence recording and safety resources in one place.
            </p>
          </div>
          <div className="md:w-1/2 w-full">
            <h4 className="text-xl font-semibold text-pink-600 mb-4">Contact Us</h4>
            <ContactForm />
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}

export default SOSAlert
