'use client'

import { useState, useEffect, useCallback } from 'react'
import { MapPin, Navigation, Shield, Hospital, Pill, RefreshCw, ExternalLink } from 'lucide-react'

type Loc = { lat: number; lng: number }

const NEARBY = [
  { label: 'Police stations', query: 'police station', icon: Shield },
  { label: 'Hospitals', query: 'hospital', icon: Hospital },
  { label: 'Pharmacies', query: 'pharmacy', icon: Pill },
]

const EmergencyServices = () => {
  const [loc, setLoc] = useState<Loc | null>(null)
  const [address, setAddress] = useState('Finding your location…')
  const [tab, setTab] = useState<'nearby' | 'route'>('nearby')
  const [dest, setDest] = useState('')
  const [mode, setMode] = useState('walking')

  const locate = useCallback(() => {
    setAddress('Finding your location…')
    if (!navigator.geolocation) {
      setAddress('Location is not supported on this device.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const here = { lat: coords.latitude, lng: coords.longitude }
        setLoc(here)
        setAddress(`${here.lat.toFixed(5)}, ${here.lng.toFixed(5)}`)
        try {
          const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${here.lat}&lon=${here.lng}`)
          const d = await r.json()
          if (d?.display_name) setAddress(d.display_name)
        } catch {
          /* keep coordinates */
        }
      },
      () => setAddress('Unable to get your location. Allow location access in your browser and tap Refresh.'),
      { enableHighAccuracy: true, timeout: 10_000 }
    )
  }, [])

  useEffect(() => {
    locate()
  }, [locate])

  const d = 0.006
  const mapSrc = loc
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${loc.lng - d},${loc.lat - d},${loc.lng + d},${loc.lat + d}&layer=mapnik&marker=${loc.lat},${loc.lng}`
    : ''

  const nearbyUrl = (q: string) =>
    loc
      ? `https://www.google.com/maps/search/${encodeURIComponent(q)}/@${loc.lat},${loc.lng},15z`
      : `https://www.google.com/maps/search/${encodeURIComponent(q + ' near me')}`

  const routeUrl = () =>
    `https://www.google.com/maps/dir/?api=1${loc ? `&origin=${loc.lat},${loc.lng}` : ''}&destination=${encodeURIComponent(dest)}&travelmode=${mode}`

  const tabs = [
    { id: 'nearby' as const, label: 'Nearby help', icon: Shield },
    { id: 'route' as const, label: 'Route to destination', icon: Navigation },
  ]

  return (
    <div className="bg-white rounded-lg shadow-md p-6 animate-fade-in max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-pink-600">Emergency Services Locator</h2>
      <div className="mb-4 p-4 bg-gray-50 rounded-lg flex items-start gap-2">
        <MapPin className="text-pink-600 mt-0.5 shrink-0" />
        <span className="font-medium flex-1 break-words text-sm">{address}</span>
        <button onClick={locate} aria-label="Refresh location" className="text-pink-600 hover:bg-pink-50 p-1 rounded">
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="flex gap-3 mb-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg transition-colors ${
              tab === t.id ? 'bg-pink-600 text-white shadow' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <t.icon className="h-5 w-5" />
            <span className="text-sm sm:text-base">{t.label}</span>
          </button>
        ))}
      </div>

      {mapSrc && (
        <iframe title="Your location" src={mapSrc} className="w-full h-72 rounded-lg border mb-4" loading="lazy" />
      )}

      {tab === 'nearby' ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {NEARBY.map((n) => (
            <a
              key={n.query}
              href={nearbyUrl(n.query)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-lg border border-pink-200 p-4 hover:bg-pink-50 text-pink-700 font-medium"
            >
              <n.icon className="h-5 w-5" /> {n.label} <ExternalLink className="h-4 w-4 opacity-60" />
            </a>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <input
            value={dest}
            onChange={(e) => setDest(e.target.value)}
            placeholder="Where are you going?"
            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500"
          />
          <select value={mode} onChange={(e) => setMode(e.target.value)} className="w-full p-2 border border-gray-300 rounded bg-white">
            <option value="walking">Walking</option>
            <option value="driving">Driving</option>
            <option value="transit">Public transport</option>
          </select>
          <a
            href={dest.trim() ? routeUrl() : undefined}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!dest.trim()}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 px-4 font-semibold text-white ${
              dest.trim() ? 'bg-pink-600 hover:bg-pink-700' : 'bg-pink-300 pointer-events-none'
            }`}
          >
            <Navigation className="h-5 w-5" /> Open directions in Google Maps
          </a>
          <ul className="text-sm text-gray-600 list-disc pl-5 space-y-1">
            <li>Prefer main, well-lit roads even if the route is a bit longer.</li>
            <li>Share your live location with a trusted person before you start.</li>
            <li>Keep your phone charged and avoid wearing both earphones.</li>
          </ul>
        </div>
      )}
    </div>
  )
}

export default EmergencyServices
