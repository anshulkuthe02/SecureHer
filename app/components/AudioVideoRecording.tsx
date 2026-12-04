'use client'

import { useState, useRef, useEffect } from 'react'
import { Video, Mic, StopCircle, Loader2, Trash2, Download } from 'lucide-react'
import { getDB } from '../lib/db'
import { v4 as uuidv4 } from 'uuid'
import { toast } from '@/hooks/use-toast'

type Item = { id: string; blob: Blob; type: string; timestamp: number; name: string; url: string }

const pickMime = (withVideo: boolean) => {
  const list = withVideo
    ? ['video/webm;codecs=vp9,opus', 'video/webm', 'video/mp4']
    : ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4']
  return list.find((t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported?.(t)) ?? ''
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

const AudioVideoRecording = () => {
  const [isRecording, setIsRecording] = useState(false)
  const [items, setItems] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [elapsed, setElapsed] = useState(0)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const itemsRef = useRef<Item[]>([])
  itemsRef.current = items

  useEffect(() => {
    ;(async () => {
      try {
        const db = await getDB()
        const all = await db.getAll('recordings')
        setItems(all.sort((a, b) => b.timestamp - a.timestamp).map((r) => ({ ...r, url: URL.createObjectURL(r.blob) })))
      } catch (e) {
        console.error('Error loading recordings:', e)
      } finally {
        setIsLoading(false)
      }
    })()
    return () => {
      itemsRef.current.forEach((i) => URL.revokeObjectURL(i.url))
      // Leaving the tab while recording: stop and save what we have.
      const r = recorderRef.current
      if (r && r.state !== 'inactive') r.stop()
    }
  }, [])

  useEffect(() => {
    if (!isRecording) return
    setElapsed(0)
    const t = setInterval(() => setElapsed((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [isRecording])

  const start = async (withVideo: boolean) => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      toast({ variant: 'destructive', title: 'Not supported', description: 'This browser cannot record. Try Chrome, Edge, Firefox or Safari 14.1+.' })
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: withVideo, audio: true })
      const mimeType = pickMime(withVideo)
      const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      const chunks: Blob[] = []
      rec.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data)
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        const type = rec.mimeType || mimeType || (withVideo ? 'video/webm' : 'audio/webm')
        const blob = new Blob(chunks, { type })
        if (blob.size === 0) return
        const record = {
          id: uuidv4(),
          blob,
          type,
          timestamp: Date.now(),
          name: `${withVideo ? 'Video' : 'Audio'} ${new Date().toLocaleString()}`,
        }
        try {
          const db = await getDB()
          await db.add('recordings', record)
          setItems((prev) => [{ ...record, url: URL.createObjectURL(blob) }, ...prev])
        } catch (e) {
          console.error('Error saving recording:', e)
          toast({ variant: 'destructive', title: 'Could not save recording' })
        }
      }
      rec.start(1000)
      recorderRef.current = rec
      setIsRecording(true)
    } catch (err) {
      console.error('Error accessing media devices:', err)
      toast({ variant: 'destructive', title: 'Permission needed', description: 'Allow camera/microphone access to record.' })
    }
  }

  const stop = () => {
    recorderRef.current?.stop()
    setIsRecording(false)
  }

  const remove = async (item: Item) => {
    try {
      const db = await getDB()
      await db.delete('recordings', item.id)
      URL.revokeObjectURL(item.url)
      setItems((prev) => prev.filter((i) => i.id !== item.id))
    } catch (e) {
      console.error('Error deleting recording:', e)
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin h-8 w-8 text-pink-600" aria-label="Loading" />
      </div>
    )
  }

  const ext = (t: string) => (t.includes('mp4') ? 'mp4' : 'webm')

  return (
    <div className="bg-white rounded-lg shadow-md p-6 animate-fade-in max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-1 text-pink-600">Audio-Video Recording</h2>
      <p className="text-sm text-gray-500 mb-4">Recordings are saved only on this device. Keep this tab open and the screen on while recording.</p>
      {!isRecording ? (
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button onClick={() => start(true)} className="bg-pink-500 hover:bg-pink-600 text-white font-bold py-2 px-4 rounded flex items-center justify-center">
            <Video className="mr-2" /> Video
          </button>
          <button onClick={() => start(false)} className="bg-pink-500 hover:bg-pink-600 text-white font-bold py-2 px-4 rounded flex items-center justify-center">
            <Mic className="mr-2" /> Audio only
          </button>
        </div>
      ) : (
        <button onClick={stop} className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded flex items-center justify-center w-full mb-4">
          <StopCircle className="mr-2" /> Stop recording ({fmt(elapsed)})
        </button>
      )}
      {items.length === 0 && <p className="text-center text-gray-500 py-4">No recordings yet.</p>}
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2 gap-2">
              <h3 className="font-semibold text-gray-800 text-sm">{item.name}</h3>
              <div className="flex shrink-0">
                <a href={item.url} download={`${item.name.replace(/[^\w-]+/g, '_')}.${ext(item.type)}`} aria-label="Download" className="text-gray-600 hover:bg-gray-200 p-2 rounded-full">
                  <Download size={18} />
                </a>
                <button onClick={() => remove(item)} aria-label="Delete" className="text-red-500 hover:bg-red-50 p-2 rounded-full">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            {item.type.startsWith('audio') ? (
              <audio src={item.url} controls className="w-full" />
            ) : (
              <video src={item.url} controls playsInline className="w-full rounded" />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default AudioVideoRecording
