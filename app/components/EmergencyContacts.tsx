'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Loader2, Phone, MessageSquare } from 'lucide-react'
import { getDB } from '../lib/db'
import { v4 as uuidv4 } from 'uuid'
import { isValidPhone, type Contact } from '@/lib/sos'
import { toast } from '@/hooks/use-toast'

const EmergencyContacts = () => {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      try {
        const db = await getDB()
        const all = await db.getAll('contacts')
        setContacts(all.sort((a, b) => b.timestamp - a.timestamp))
      } catch (error) {
        console.error('Error loading contacts:', error)
        toast({ variant: 'destructive', title: 'Could not load contacts' })
      } finally {
        setIsLoading(false)
      }
    })()
  }, [])

  const addContact = async (e: React.FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    const p = phone.trim()
    if (!n || !p) return
    if (!isValidPhone(p)) {
      toast({ variant: 'destructive', title: 'Check the number', description: 'Enter a valid phone number (7-15 digits).' })
      return
    }
    const newContact: Contact = { id: uuidv4(), name: n, phone: p, timestamp: Date.now() }
    try {
      const db = await getDB()
      await db.add('contacts', newContact)
      setContacts((prev) => [newContact, ...prev])
      setName('')
      setPhone('')
    } catch (error) {
      console.error('Error adding contact:', error)
      toast({ variant: 'destructive', title: 'Could not save contact' })
    }
  }

  const removeContact = async (id: string) => {
    try {
      const db = await getDB()
      await db.delete('contacts', id)
      setContacts((prev) => prev.filter((c) => c.id !== id))
    } catch (error) {
      console.error('Error removing contact:', error)
      toast({ variant: 'destructive', title: 'Could not delete contact' })
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin h-8 w-8 text-pink-600" aria-label="Loading" />
      </div>
    )
  }

  const input = 'w-full mb-2 p-2 border border-gray-300 rounded focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500'

  return (
    <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-1 text-pink-600">Emergency Contacts</h2>
      <p className="text-sm text-gray-500 mb-4">These people are texted when you use SOS. Contacts are stored only on this device.</p>
      <form onSubmit={addContact} className="mb-4">
        <input type="text" placeholder="Contact Name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} className={input} />
        <input type="tel" placeholder="Contact Phone (e.g. +91 98765 43210)" value={phone} onChange={(e) => setPhone(e.target.value)} required className={input} />
        <button
          type="submit"
          className="bg-pink-500 hover:bg-pink-600 text-white font-bold py-2 px-4 rounded transition-colors flex items-center justify-center w-full"
        >
          <Plus className="mr-2" /> Add Contact
        </button>
      </form>
      {contacts.length === 0 && <p className="text-center text-gray-500 py-6">No contacts yet. Add at least one trusted person.</p>}
      <div className="space-y-2">
        {contacts.map((contact) => (
          <div key={contact.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="min-w-0">
              <h3 className="font-semibold text-gray-800 truncate">{contact.name}</h3>
              <p className="text-gray-600">{contact.phone}</p>
            </div>
            <div className="flex items-center shrink-0">
              <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} aria-label={`Call ${contact.name}`} className="text-green-600 hover:bg-green-50 p-2 rounded-full">
                <Phone size={18} />
              </a>
              <a href={`sms:${contact.phone.replace(/[^\d+]/g, '')}`} aria-label={`Text ${contact.name}`} className="text-blue-600 hover:bg-blue-50 p-2 rounded-full">
                <MessageSquare size={18} />
              </a>
              <button onClick={() => removeContact(contact.id)} aria-label={`Delete ${contact.name}`} className="text-red-500 hover:text-red-600 p-2 rounded-full hover:bg-red-50">
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default EmergencyContacts
