// Local, on-device account handling.
// NOTE: there is no backend. The account lives in this browser only. The password is
// never stored in plain text (PBKDF2-SHA256 + random salt), but this is NOT a
// replacement for server-side authentication.
import { getDB } from '@/app/lib/db'

const USER_KEY = 'userData'
const AUTH_KEY = 'secureher_auth'
const SESSION_KEY = 'secureher_session'

export type UserProfile = {
  name: string
  email: string
  mobile: string
  avatar?: string
}

type AuthRecord = { salt: string; hash: string }
export type AuthResult = { ok: true } | { ok: false; error: string }

const toHex = (buf: ArrayBuffer | Uint8Array) =>
  Array.from(new Uint8Array(buf as ArrayBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

async function hashPassword(password: string, salt: string): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Secure context required. Open the app over https:// or localhost.')
  }
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', iterations: 100_000, salt: new TextEncoder().encode(salt) },
    key,
    256
  )
  return toHex(bits)
}

const newSalt = () => toHex(crypto.getRandomValues(new Uint8Array(16)))

export function getUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as UserProfile) : null
  } catch {
    return null
  }
}

export function saveUser(user: UserProfile) {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function isLoggedIn(): boolean {
  return localStorage.getItem(SESSION_KEY) === '1' && getUser() !== null
}

export function logout() {
  localStorage.removeItem(SESSION_KEY)
}

export async function register(profile: UserProfile, password: string): Promise<AuthResult> {
  if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' }
  if (getUser()) {
    return { ok: false, error: 'An account already exists on this device. Please log in.' }
  }
  try {
    const salt = newSalt()
    const hash = await hashPassword(password, salt)
    localStorage.setItem(AUTH_KEY, JSON.stringify({ salt, hash } satisfies AuthRecord))
    saveUser({ ...profile, email: profile.email.trim() })
    localStorage.setItem(SESSION_KEY, '1')
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Could not create account.' }
  }
}

export async function login(email: string, password: string): Promise<AuthResult> {
  const user = getUser()
  if (!user) return { ok: false, error: 'No account found on this device. Please register first.' }
  if (user.email.trim().toLowerCase() !== email.trim().toLowerCase()) {
    return { ok: false, error: 'Invalid email or password.' }
  }
  try {
    const raw = localStorage.getItem(AUTH_KEY)
    if (!raw) {
      // Account created by an older version of the app (no password stored): set it now.
      const salt = newSalt()
      localStorage.setItem(AUTH_KEY, JSON.stringify({ salt, hash: await hashPassword(password, salt) }))
    } else {
      const rec = JSON.parse(raw) as AuthRecord
      if ((await hashPassword(password, rec.salt)) !== rec.hash) {
        return { ok: false, error: 'Invalid email or password.' }
      }
    }
    localStorage.setItem(SESSION_KEY, '1')
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Login failed.' }
  }
}

/** Wipes the account, contacts and recordings stored on this device. */
export async function resetLocalData() {
  localStorage.removeItem(USER_KEY)
  localStorage.removeItem(AUTH_KEY)
  localStorage.removeItem(SESSION_KEY)
  localStorage.removeItem('secureher_shake')
  try {
    const db = await getDB()
    await db.clear('contacts')
    await db.clear('recordings')
  } catch (e) {
    console.error('Could not clear local database', e)
  }
}
