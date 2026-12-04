'use client'

import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Phone, MessageSquareWarning, Share2, Copy, Mic, X, Users } from 'lucide-react'
import { buildSosMessage, getContacts, getPosition, smsHref, type Contact } from '@/lib/sos'
import { getUser } from '@/lib/auth'
import { toast } from '@/hooks/use-toast'

const COUNTDOWN = 5

type Props = { open: boolean; onClose: () => void; onNavigate: (section: string) => void }

export default function SOSOverlay({ open, onClose, onNavigate }: Props) {
  const [seconds, setSeconds] = useState(COUNTDOWN)
  const [ready, setReady] = useState(false)
  const [contacts, setContacts] = useState<Contact[]>([])
  const [message, setMessage] = useState('')
  const [locating, setLocating] = useState(true)
  const run = useRef(0)

  useEffect(() => {
    if (!open) return
    const id = ++run.current
    const name = getUser()?.name ?? ''
    setSeconds(COUNTDOWN)
    setReady(false)
    setLocating(true)
    setMessage(buildSosMessage(name, null))
    navigator.vibrate?.([300, 150, 300])

    getContacts().then((c) => run.current === id && setContacts(c))
    getPosition().then((pos) => {
      if (run.current !== id) return
      setMessage(buildSosMessage(name, pos))
      setLocating(false)
    })

    const timer = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(timer)
          setReady(true)
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => {
      clearInterval(timer)
      run.current++
    }
  }, [open])

  if (!open) return null

  const share = async () => {
    try {
      await navigator.share({ title: 'SOS - I need help', text: message })
    } catch {
      /* user cancelled */
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message)
      toast({ title: 'Copied', description: 'SOS message copied. Paste it in any chat.' })
    } catch {
      toast({ variant: 'destructive', title: 'Could not copy' })
    }
  }

  const go = (section: string) => {
    onNavigate(section)
    onClose()
  }

  const btn = 'w-full flex items-center justify-center gap-2 rounded-lg py-3 px-4 font-semibold transition-colors'

  return (
    <div role="dialog" aria-modal="true" aria-label="SOS alert" className="fixed inset-0 z-[100] bg-red-700/95 text-white overflow-y-auto">
      <div className="min-h-full flex flex-col items-center justify-center p-6 max-w-md mx-auto gap-4">
        <AlertTriangle className="h-16 w-16" aria-hidden />
        <h2 className="text-3xl font-bold">SOS</h2>

        {!ready ? (
          <>
            <p className="text-lg text-center">Starting emergency actions in</p>
            <div className="text-7xl font-bold tabular-nums" aria-live="polite">{seconds}</div>
            <button onClick={() => setReady(true)} className={`${btn} bg-white text-red-700 hover:bg-red-50`}>Continue now</button>
            <button onClick={onClose} className={`${btn} bg-red-900/60 hover:bg-red-900`}>
              <X className="h-5 w-5" /> Cancel - I&apos;m safe
            </button>
          </>
        ) : (
          <>
            <p className="text-center text-sm opacity-90">
              {locating ? 'Getting your location…' : 'Your location is added to the message.'}
            </p>
            <a href="tel:112" className={`${btn} bg-white text-red-700 hover:bg-red-50 text-xl`}>
              <Phone className="h-6 w-6" /> Call 112 (Emergency)
            </a>
            {contacts.length > 0 ? (
              <a href={smsHref(contacts.map((c) => c.phone), message)} className={`${btn} bg-red-900 hover:bg-red-950`}>
                <MessageSquareWarning className="h-5 w-5" /> Text my {contacts.length} contact{contacts.length > 1 ? 's' : ''}
              </a>
            ) : (
              <button onClick={() => go('contacts')} className={`${btn} bg-red-900 hover:bg-red-950`}>
                <Users className="h-5 w-5" /> No contacts saved - add some
              </button>
            )}
            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <button onClick={share} className={`${btn} bg-red-900/70 hover:bg-red-900`}>
                <Share2 className="h-5 w-5" /> Share via WhatsApp / other apps
              </button>
            )}
            <button onClick={copy} className={`${btn} bg-red-900/70 hover:bg-red-900`}>
              <Copy className="h-5 w-5" /> Copy message
            </button>
            <button onClick={() => go('recording')} className={`${btn} bg-red-900/70 hover:bg-red-900`}>
              <Mic className="h-5 w-5" /> Record audio / video evidence
            </button>
            <button onClick={onClose} className={`${btn} border border-white/60 hover:bg-white/10`}>Close</button>
            <p className="text-xs text-center opacity-80">
              SecureHer can&apos;t send texts by itself. Tap &ldquo;Text my contacts&rdquo; and press send in your messages app.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
