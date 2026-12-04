'use client'

import { useEffect, useRef, useState } from 'react'
import { MessageCircle, X } from 'lucide-react'

type Msg = { text: string; sender: 'user' | 'bot'; sos?: boolean }

const RULES: { keys: string[]; reply: string; sos?: boolean }[] = [
  {
    keys: ['follow', 'stalk'],
    reply:
      "If you think you're being followed: don't go home or to a quiet place. Head to a crowded, well-lit spot (shop, petrol pump, police booth). Call someone and stay on the line, or call 112.",
    sos: true,
  },
  {
    keys: ['cab', 'taxi', 'uber', 'ola', 'auto', 'ride', 'driver'],
    reply:
      'In a cab: share the trip/live location with someone you trust, check that the number plate and driver match the app, and keep your phone charged. If something feels wrong, ask to stop in a busy place and call 112.',
  },
  {
    keys: ['harass', 'molest', 'grope', 'touch', 'eve teas', 'catcall', 'assault'],
    reply:
      "I'm sorry this happened. It is not your fault. Move to a safe place, call 112 or the Women Helpline 181, and note down details (time, place, description). You can report to the nearest police station.",
    sos: true,
  },
  {
    keys: ['husband', 'domestic', 'abuse', 'violence', 'beat', 'in-law', 'dowry'],
    reply:
      'If you face violence at home, call 181 (Women Helpline) or 112. If possible go to a safe place such as a relative or friend. The Protection of Women from Domestic Violence Act, 2005 lets you seek protection and shelter.',
    sos: true,
  },
  {
    keys: ['cyber', 'online', 'blackmail', 'morph', 'photo', 'instagram', 'whatsapp', 'hack'],
    reply:
      "For online harassment or blackmail: don't pay or reply, take screenshots, block the person, and report at cybercrime.gov.in or call 1930.",
  },
  {
    keys: ['alone', 'night', 'dark', 'walking', 'late'],
    reply:
      'Walking alone: stay on main, lit roads, keep one ear free of earphones, share your live location, and schedule a Fake Call if you need an excuse to leave. Trust your instincts.',
  },
  {
    keys: ['scared', 'afraid', 'panic', 'anxious', 'nervous'],
    reply:
      "You're not alone. Try slow breathing: in for 4, hold 4, out for 6. If you feel in danger right now, use the SOS button or call 112.",
    sos: true,
  },
  {
    keys: ['sos', 'help', 'emergency', 'danger', 'attack'],
    reply: 'If you are in danger, call 112 now or open SOS to alert your contacts with your location.',
    sos: true,
  },
  {
    keys: ['hi', 'hello', 'hey'],
    reply: 'Hi! Ask me about safety tips: being followed, cabs, walking alone, harassment, domestic violence, or online abuse.',
  },
]

const FALLBACK =
  'I can share tips on: being followed, cabs, walking alone at night, harassment, domestic violence and online abuse. In an emergency, call 112.'

const reply = (text: string): Msg => {
  const t = text.toLowerCase()
  const hit = RULES.find((r) => r.keys.some((k) => new RegExp(`\\b${k}`).test(t)))
  return { sender: 'bot', text: hit?.reply ?? FALLBACK, sos: hit?.sos }
}

const FloatingChatbot = ({ onSOS }: { onSOS: () => void }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([
    {
      sender: 'bot',
      text: "I'm a built-in safety-tips helper (not a live person). In an emergency call 112.",
    },
  ])
  const [input, setInput] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    setMessages((m) => [...m, { text, sender: 'user' }])
    setInput('')
    setTimeout(() => setMessages((m) => [...m, reply(text)]), 400)
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-[calc(100vw-2rem)] max-w-80 bg-white rounded-lg shadow-xl animate-slide-in">
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="font-semibold text-gray-800">Safety Tips</h3>
            <button onClick={() => setIsOpen(false)} aria-label="Close chat" className="text-gray-500 hover:text-gray-700">
              <X size={20} />
            </button>
          </div>
          <div className="h-96 max-h-[60vh] flex flex-col">
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={m.sender === 'user' ? 'ml-auto max-w-[85%]' : 'max-w-[85%]'}>
                  <div className={`${m.sender === 'user' ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-800'} rounded-lg p-3 text-sm`}>
                    {m.text}
                  </div>
                  {m.sos && (
                    <div className="flex gap-2 mt-1">
                      <a href="tel:112" className="text-xs rounded-full bg-red-600 text-white px-3 py-1">Call 112</a>
                      <button onClick={onSOS} className="text-xs rounded-full border border-red-600 text-red-600 px-3 py-1">Open SOS</button>
                    </div>
                  )}
                </div>
              ))}
              <div ref={endRef} />
            </div>
            <form onSubmit={handleSubmit} className="p-3 border-t">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 min-w-0 p-2 border rounded-lg focus:outline-none focus:border-pink-500"
                />
                <button type="submit" className="bg-pink-500 text-white px-3 rounded-lg hover:bg-pink-600">Send</button>
              </div>
            </form>
          </div>
        </div>
      )}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open safety tips chat"
        className="bg-pink-500 text-white p-3 rounded-full shadow-lg hover:bg-pink-600 transition-colors"
      >
        <MessageCircle size={24} />
      </button>
    </div>
  )
}

export default FloatingChatbot
