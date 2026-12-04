'use client'

import { useEffect, useRef, useState } from 'react'
import { Phone, PhoneOff, Calendar, X } from 'lucide-react'

type Scheduled = { name: string; number: string; at: number }
type Phase = 'idle' | 'ringing' | 'connected'

const PRESETS = [
  { label: 'In 5 seconds', ms: 5_000 },
  { label: 'In 30 seconds', ms: 30_000 },
  { label: 'In 1 minute', ms: 60_000 },
  { label: 'In 5 minutes', ms: 300_000 },
]

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

const FakeCaller = () => {
  const [name, setName] = useState('Mom')
  const [number, setNumber] = useState('')
  const [delay, setDelay] = useState('5000')
  const [when, setWhen] = useState('')
  const [scheduled, setScheduled] = useState<Scheduled | null>(null)
  const [remaining, setRemaining] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const [callSecs, setCallSecs] = useState(0)

  const ctxRef = useRef<AudioContext | null>(null)
  const ringTimer = useRef<ReturnType<typeof setInterval>>()
  const callTimeout = useRef<ReturnType<typeof setTimeout>>()

  const unlockAudio = () => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      ctxRef.current = ctxRef.current ?? new Ctx()
      void ctxRef.current.resume()
    } catch {
      /* audio unavailable */
    }
  }

  const burst = () => {
    const ctx = ctxRef.current
    if (ctx) {
      const gain = ctx.createGain()
      gain.gain.value = 0.25
      gain.connect(ctx.destination)
      for (const f of [440, 480]) {
        const o = ctx.createOscillator()
        o.frequency.value = f
        o.connect(gain)
        o.start()
        o.stop(ctx.currentTime + 1.2)
      }
    }
    navigator.vibrate?.([600, 200, 600])
  }

  const startRing = () => {
    setPhase('ringing')
    burst()
    ringTimer.current = setInterval(burst, 3000)
  }
  const stopRing = () => {
    clearInterval(ringTimer.current)
    navigator.vibrate?.(0)
  }

  // countdown to the scheduled call
  useEffect(() => {
    if (!scheduled) return
    const tick = () => {
      const left = scheduled.at - Date.now()
      if (left <= 0) {
        setScheduled(null)
        startRing()
      } else setRemaining(Math.ceil(left / 1000))
    }
    tick()
    const t = setInterval(tick, 500)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scheduled])

  // call timer
  useEffect(() => {
    if (phase !== 'connected') return
    setCallSecs(0)
    const t = setInterval(() => setCallSecs((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [phase])

  useEffect(
    () => () => {
      clearInterval(ringTimer.current)
      clearTimeout(callTimeout.current)
      window.speechSynthesis?.cancel()
      void ctxRef.current?.close()
    },
    []
  )

  const schedule = (e: React.FormEvent) => {
    e.preventDefault()
    unlockAudio()
    const at = delay === 'custom' ? new Date(when).getTime() : Date.now() + Number(delay)
    if (!Number.isFinite(at) || at <= Date.now()) return
    setScheduled({ name: name.trim() || 'Unknown', number: number.trim(), at })
  }

  const accept = () => {
    stopRing()
    setPhase('connected')
    try {
      const u = new SpeechSynthesisUtterance("Hey, where are you? I've been waiting. Are you almost here?")
      window.speechSynthesis?.speak(u)
    } catch {
      /* no speech */
    }
  }

  const end = () => {
    stopRing()
    window.speechSynthesis?.cancel()
    setPhase('idle')
  }

  const callerName = scheduled?.name ?? name
  const callerNumber = scheduled?.number ?? number

  return (
    <div className="bg-white rounded-lg shadow-md p-6 animate-fade-in max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-1 text-pink-600">Fake Caller</h2>
      <p className="text-sm text-gray-500 mb-4">
        Get an incoming call on this screen to help you leave an uncomfortable situation. Keep this tab open and your sound on.
      </p>

      <form onSubmit={schedule} className="space-y-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Caller name" required className="w-full p-2 border border-gray-300 rounded" />
        <input value={number} onChange={(e) => setNumber(e.target.value)} type="tel" placeholder="Caller number (optional)" className="w-full p-2 border border-gray-300 rounded" />
        <select value={delay} onChange={(e) => setDelay(e.target.value)} className="w-full p-2 border border-gray-300 rounded bg-white">
          {PRESETS.map((p) => (
            <option key={p.ms} value={p.ms}>{p.label}</option>
          ))}
          <option value="custom">Pick a time…</option>
        </select>
        {delay === 'custom' && (
          <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} required className="w-full p-2 border border-gray-300 rounded" />
        )}
        <button type="submit" className="bg-pink-500 hover:bg-pink-600 text-white font-bold py-2 px-4 rounded flex items-center justify-center w-full">
          <Calendar className="mr-2" /> Schedule call
        </button>
      </form>

      {scheduled && (
        <div className="mt-4 p-3 bg-pink-100 rounded animate-slide-in flex items-center justify-between">
          <div>
            <p className="font-semibold">{scheduled.name} will call in {remaining >= 60 ? fmt(remaining) : `${remaining}s`}</p>
            <p className="text-sm text-gray-600">At {new Date(scheduled.at).toLocaleTimeString()}</p>
          </div>
          <button onClick={() => setScheduled(null)} aria-label="Cancel scheduled call" className="p-2 rounded-full hover:bg-pink-200">
            <X size={18} />
          </button>
        </div>
      )}

      {phase !== 'idle' && (
        <div role="dialog" aria-modal="true" aria-label="Incoming call" className="fixed inset-0 z-[100] bg-gray-900 text-white flex flex-col items-center justify-between py-20 px-6">
          <div className="text-center">
            <p className="text-sm text-gray-400 mb-2">{phase === 'ringing' ? 'Incoming call' : fmt(callSecs)}</p>
            <h3 className="text-4xl font-semibold">{callerName}</h3>
            {callerNumber && <p className="text-gray-400 mt-2">{callerNumber}</p>}
          </div>
          {phase === 'ringing' ? (
            <div className="flex gap-16">
              <button onClick={end} aria-label="Decline" className="h-16 w-16 rounded-full bg-red-500 flex items-center justify-center">
                <PhoneOff />
              </button>
              <button onClick={accept} aria-label="Accept" className="h-16 w-16 rounded-full bg-green-500 flex items-center justify-center animate-pulse">
                <Phone />
              </button>
            </div>
          ) : (
            <button onClick={end} aria-label="End call" className="h-16 w-16 rounded-full bg-red-500 flex items-center justify-center">
              <PhoneOff />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default FakeCaller
