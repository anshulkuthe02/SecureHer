'use client'

import { useEffect, useState } from 'react'
import { Mail, Phone, LogOut, Pencil, Trash2, User as UserIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getUser, logout, resetLocalData, saveUser, type UserProfile } from '@/lib/auth'

const empty: UserProfile = { name: '', email: '', mobile: '' }

const Profile = () => {
  const router = useRouter()
  const [user, setUser] = useState<UserProfile>(empty)
  const [updatedUser, setUpdatedUser] = useState<UserProfile>(empty)
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    const u = getUser()
    if (u) setUser(u)
  }, [])

  const handleLogout = () => {
    logout()
    router.replace('/login')
  }

  const handleDelete = async () => {
    if (!confirm('Delete your account, emergency contacts and recordings from this device? This cannot be undone.')) return
    await resetLocalData()
    router.replace('/register')
  }

  const handleSave = () => {
    setIsEditing(false)
    setUser(updatedUser)
    saveUser(updatedUser)
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-8 max-w-md mx-auto relative">
      {!isEditing && (
        <button onClick={() => { setUpdatedUser(user); setIsEditing(true) }} aria-label="Edit profile" className="absolute top-4 right-4 text-pink-500 hover:text-pink-600">
          <Pencil size={20} />
        </button>
      )}
      <div className="flex flex-col items-center">
        <div className="w-28 h-28 rounded-full mb-4 border-4 border-pink-500 bg-pink-100 flex items-center justify-center">
          <UserIcon className="h-14 w-14 text-pink-500" />
        </div>
        {isEditing ? (
          <Input name="name" value={updatedUser.name} onChange={(e) => setUpdatedUser({ ...updatedUser, name: e.target.value })} className="text-2xl font-bold text-gray-800 mb-4 text-center" />
        ) : (
          <h2 className="text-2xl font-bold text-gray-800 mb-4">{user.name}</h2>
        )}
      </div>
      <div className="space-y-4">
        <div className="flex items-center">
          <Mail className="text-pink-500 mr-2 shrink-0" />
          {isEditing ? (
            <Input type="email" value={updatedUser.email} onChange={(e) => setUpdatedUser({ ...updatedUser, email: e.target.value })} />
          ) : (
            <span className="break-all">{user.email}</span>
          )}
        </div>
        <div className="flex items-center">
          <Phone className="text-pink-500 mr-2 shrink-0" />
          {isEditing ? (
            <Input type="tel" value={updatedUser.mobile} onChange={(e) => setUpdatedUser({ ...updatedUser, mobile: e.target.value })} />
          ) : (
            <span>{user.mobile}</span>
          )}
        </div>
      </div>
      {isEditing && (
        <div className="mt-4 flex gap-2">
          <Button onClick={handleSave} className="flex-1 bg-pink-500 hover:bg-pink-600 text-white">Save Changes</Button>
          <Button onClick={() => setIsEditing(false)} variant="outline" className="flex-1">Cancel</Button>
        </div>
      )}
      <button onClick={handleLogout} className="mt-8 w-full flex justify-center items-center py-2 px-4 rounded-md shadow-sm text-sm font-medium text-white bg-pink-600 hover:bg-pink-700">
        <LogOut className="mr-2" size={18} /> Logout
      </button>
      <button onClick={handleDelete} className="mt-3 w-full flex justify-center items-center py-2 px-4 rounded-md text-sm font-medium text-red-600 border border-red-200 hover:bg-red-50">
        <Trash2 className="mr-2" size={16} /> Delete my data from this device
      </button>
    </div>
  )
}

export default Profile
