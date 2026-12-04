'use client'

import { useRouter } from 'next/navigation'
import { Shield, Phone, Book, Video, MapPin, HeartPulse, PhoneCall, Mic, User, ShieldCheck, LogOut } from 'lucide-react'
import { logout } from '@/lib/auth'

const navItems = [
  { id: 'sos', label: 'SOS', icon: Shield },
  { id: 'contacts', label: 'Contacts', icon: Phone },
  { id: 'acts', label: 'Safety Acts', icon: Book },
  { id: 'self-defense', label: 'Self Defense', icon: Video },
  { id: 'services', label: 'Emergency Services', icon: MapPin },
  { id: 'helpline', label: 'Helpline', icon: HeartPulse },
  { id: 'fake-call', label: 'Fake Call', icon: PhoneCall },
  { id: 'recording', label: 'Recording', icon: Mic },
  { id: 'profile', label: 'Profile', icon: User },
]

type Props = { setActiveSection: (id: string) => void; activeSection: string }

const Sidebar = ({ setActiveSection, activeSection }: Props) => {
  const router = useRouter()
  const handleLogout = () => {
    logout()
    router.replace('/login')
  }

  return (
    <nav className="bg-pink-600 text-white w-full md:w-64 md:min-h-screen p-4" aria-label="Main">
      <div className="flex md:flex-col md:h-full">
        <div className="flex items-center space-x-3 mb-8 mr-4 md:mr-0 shrink-0">
          <ShieldCheck className="w-10 h-10" aria-hidden />
          <h1 className="text-2xl font-bold hidden md:block">SECURE HER</h1>
        </div>
        <ul className="flex md:flex-col space-x-4 md:space-x-0 md:space-y-2 overflow-x-auto md:overflow-x-visible">
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setActiveSection(item.id)}
                aria-label={item.label}
                aria-current={activeSection === item.id ? 'page' : undefined}
                className={`flex items-center space-x-2 p-2 rounded-lg transition-colors duration-200 w-full ${
                  activeSection === item.id ? 'bg-pink-700' : 'hover:bg-pink-700'
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span className="hidden md:inline">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-auto hidden md:block">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-pink-700 rounded-lg hover:bg-pink-800 transition-colors duration-200"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Sidebar
