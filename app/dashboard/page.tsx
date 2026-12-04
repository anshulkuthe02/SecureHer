'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import SOSAlert from '../components/SOSAlert'
import SOSOverlay from '../components/SOSOverlay'
import EmergencyContacts from '../components/EmergencyContacts'
import SafetyActs from '../components/SafetyActs'
import SelfDefense from '../components/SelfDefense'
import EmergencyServices from '../components/EmergencyServices'
import HelplineDirectory from '../components/HelplineDirectory'
import FakeCaller from '../components/FakeCaller'
import FloatingChatbot from '../components/FloatingChatbot'
import AudioVideoRecording from '../components/AudioVideoRecording'
import Profile from '../components/Profile'
import { isLoggedIn } from '@/lib/auth'
import { toast } from '@/hooks/use-toast'
import {
  motionSupported,
  needsMotionPermission,
  requestMotionPermission,
  useShakeDetection,
} from '@/hooks/use-shake-detection'

const SHAKE_KEY = 'secureher_shake'

export default function Dashboard() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [activeSection, setActiveSection] = useState('sos')
  const [sosOpen, setSosOpen] = useState(false)
  const [shakeOn, setShakeOn] = useState(true)
  const [motionReady, setMotionReady] = useState(true)
  const [shakeSupported, setShakeSupported] = useState(false)

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace('/login')
      return
    }
    setShakeOn(localStorage.getItem(SHAKE_KEY) !== '0')
    setMotionReady(!needsMotionPermission())
    setShakeSupported(motionSupported())
    setReady(true)
  }, [router])

  useShakeDetection(() => setSosOpen(true), ready && shakeOn && motionReady && !sosOpen)

  const toggleShake = useCallback(async () => {
    if (shakeOn) {
      setShakeOn(false)
      localStorage.setItem(SHAKE_KEY, '0')
      return
    }
    if (needsMotionPermission() && !motionReady) {
      const ok = await requestMotionPermission()
      setMotionReady(ok)
      if (!ok) {
        toast({ variant: 'destructive', title: 'Permission denied', description: 'Allow motion access in your browser settings to use shake-to-SOS.' })
        return
      }
    }
    setShakeOn(true)
    localStorage.setItem(SHAKE_KEY, '1')
  }, [shakeOn, motionReady])

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-100 to-purple-200">
        <Loader2 className="animate-spin h-8 w-8 text-pink-600" aria-label="Loading" />
      </div>
    )
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gradient-to-br from-pink-100 to-purple-200">
      <Sidebar setActiveSection={setActiveSection} activeSection={activeSection} />
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 p-4 overflow-auto">
          {activeSection === 'sos' && (
            <SOSAlert
              onTrigger={() => setSosOpen(true)}
              shakeOn={shakeOn && motionReady}
              shakeSupported={shakeSupported}
              onToggleShake={toggleShake}
            />
          )}
          {activeSection === 'contacts' && <EmergencyContacts />}
          {activeSection === 'acts' && <SafetyActs />}
          {activeSection === 'self-defense' && <SelfDefense />}
          {activeSection === 'services' && <EmergencyServices />}
          {activeSection === 'helpline' && <HelplineDirectory />}
          {activeSection === 'fake-call' && <FakeCaller />}
          {activeSection === 'recording' && <AudioVideoRecording />}
          {activeSection === 'profile' && <Profile />}
        </main>
        <FloatingChatbot onSOS={() => setSosOpen(true)} />
      </div>
      <SOSOverlay open={sosOpen} onClose={() => setSosOpen(false)} onNavigate={setActiveSection} />
    </div>
  )
}
