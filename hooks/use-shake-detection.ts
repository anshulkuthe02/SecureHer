'use client'

import { useEffect, useRef } from 'react'

type MotionCtor = typeof DeviceMotionEvent & { requestPermission?: () => Promise<'granted' | 'denied'> }

export const motionSupported = () => typeof window !== 'undefined' && 'DeviceMotionEvent' in window

export const needsMotionPermission = () =>
  motionSupported() && typeof (DeviceMotionEvent as MotionCtor).requestPermission === 'function'

/** iOS only: must be called from a tap. */
export async function requestMotionPermission(): Promise<boolean> {
  try {
    const fn = (DeviceMotionEvent as MotionCtor).requestPermission
    if (!fn) return true
    return (await fn()) === 'granted'
  } catch {
    return false
  }
}

/**
 * Calls onShake when the phone is shaken hard ~6 times within 1.2 s.
 * 15 s cooldown prevents repeat triggers.
 */
export function useShakeDetection(onShake: () => void, enabled: boolean) {
  const cb = useRef(onShake)
  cb.current = onShake

  useEffect(() => {
    if (!enabled || !motionSupported()) return
    let last: { x: number; y: number; z: number } | null = null
    let hits: number[] = []
    let lastTrigger = 0

    const handler = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity
      if (!a || a.x == null || a.y == null || a.z == null) return
      if (last) {
        const delta = Math.abs(a.x - last.x) + Math.abs(a.y - last.y) + Math.abs(a.z - last.z)
        if (delta > 25) {
          const now = Date.now()
          hits = hits.filter((t) => now - t < 1200)
          hits.push(now)
          if (hits.length >= 6 && now - lastTrigger > 15_000) {
            lastTrigger = now
            hits = []
            cb.current()
          }
        }
      }
      last = { x: a.x, y: a.y, z: a.z }
    }

    window.addEventListener('devicemotion', handler)
    return () => window.removeEventListener('devicemotion', handler)
  }, [enabled])
}
