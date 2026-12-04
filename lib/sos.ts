import { getDB } from '@/app/lib/db'

export type Contact = { id: string; name: string; phone: string; timestamp: number }

export async function getContacts(): Promise<Contact[]> {
  try {
    const db = await getDB()
    const all = await db.getAll('contacts')
    return all.sort((a, b) => b.timestamp - a.timestamp)
  } catch {
    return []
  }
}

export function getPosition(timeoutMs = 8000): Promise<GeolocationPosition | null> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return resolve(null)
    navigator.geolocation.getCurrentPosition(
      (p) => resolve(p),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 30_000 }
    )
  })
}

export const mapsLink = (lat: number, lng: number) => `https://www.google.com/maps?q=${lat},${lng}`

export function buildSosMessage(name: string, pos: GeolocationPosition | null): string {
  const who = name ? ` - ${name}` : ''
  const where = pos
    ? `My location: ${mapsLink(pos.coords.latitude, pos.coords.longitude)} (accuracy ~${Math.round(pos.coords.accuracy)} m)`
    : 'My location could not be detected. Please call me.'
  return `EMERGENCY! I need help${who}.\n${where}\nTime: ${new Date().toLocaleString()}\nSent via SecureHer`
}

export function smsHref(phones: string[], body: string): string {
  const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent)
  const list = phones.map((p) => p.replace(/[^\d+]/g, '')).join(',')
  return `sms:${list}${isIOS ? '&' : '?'}body=${encodeURIComponent(body)}`
}

export const isValidPhone = (v: string) => {
  const digits = v.replace(/\D/g, '')
  return /^[\d+\s()-]+$/.test(v.trim()) && digits.length >= 7 && digits.length <= 15
}
