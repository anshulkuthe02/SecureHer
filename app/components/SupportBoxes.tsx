'use client'

import { useState } from 'react'
import { LifeBuoy, HeartHandshake, Share2, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog'
import { toast } from '@/hooks/use-toast'
import { getContacts, getPosition, mapsLink, smsHref } from '@/lib/sos'

const CallRow = ({ label, number }: { label: string; number: string }) => (
  <a
    href={`tel:${number}`}
    className="flex items-center justify-between rounded-lg border border-pink-200 p-3 hover:bg-pink-50"
  >
    <span className="font-medium">{label}</span>
    <span className="flex items-center gap-2 font-bold text-pink-600">
      <Phone className="h-4 w-4" /> {number}
    </span>
  </a>
)

const SupportBoxes = () => {
  const [isSharing, setIsSharing] = useState(false)

  const shareLocation = async () => {
    setIsSharing(true)
    try {
      const pos = await getPosition(10_000)
      if (!pos) {
        toast({ variant: 'destructive', title: 'Location unavailable', description: 'Allow location access and try again.' })
        return
      }
      const text = `My current location: ${mapsLink(pos.coords.latitude, pos.coords.longitude)} (shared via SecureHer)`
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ title: 'My location', text })
        } catch {
          /* cancelled */
        }
        return
      }
      const contacts = await getContacts()
      if (contacts.length > 0) {
        window.location.href = smsHref(contacts.map((c) => c.phone), text)
        return
      }
      await navigator.clipboard.writeText(text)
      toast({ title: 'Location link copied', description: 'Paste it into any chat to share it.' })
    } catch {
      toast({ variant: 'destructive', title: 'Could not share location' })
    } finally {
      setIsSharing(false)
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 animate-fade-in w-full max-w-4xl">
      <Card className="hover-scale bg-white">
        <CardContent className="p-6 flex flex-col items-center justify-center h-full">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" className="w-full h-full flex flex-col items-center justify-center gap-4">
                <LifeBuoy className="h-8 w-8 text-pink-600" />
                <div className="text-center">
                  <h3 className="font-semibold mb-1">Get Help Now</h3>
                  <p className="text-sm text-muted-foreground">24/7 emergency helplines</p>
                </div>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-white">
              <DialogHeader>
                <DialogTitle>Call for help</DialogTitle>
                <DialogDescription>Tap a number to call. All are free to dial from India.</DialogDescription>
              </DialogHeader>
              <div className="space-y-2">
                <CallRow label="Emergency (all services)" number="112" />
                <CallRow label="Women Helpline" number="181" />
                <CallRow label="Police" number="100" />
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      <Card className="hover-scale bg-white">
        <CardContent className="p-6 flex flex-col items-center justify-center h-full">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" className="w-full h-full flex flex-col items-center justify-center gap-4">
                <HeartHandshake className="h-8 w-8 text-pink-600" />
                <div className="text-center">
                  <h3 className="font-semibold mb-1">Counseling Support</h3>
                  <p className="text-sm text-muted-foreground">Talk to someone</p>
                </div>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-white">
              <DialogHeader>
                <DialogTitle>Counseling &amp; support</DialogTitle>
                <DialogDescription>
                  Online booking isn&apos;t available in this app yet. The Women Helpline can guide you to counseling, legal aid and shelter.
                </DialogDescription>
              </DialogHeader>
              <CallRow label="Women Helpline" number="181" />
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      <Card className="hover-scale bg-white">
        <CardContent className="p-6 flex flex-col items-center justify-center h-full">
          <Button
            variant="ghost"
            className="w-full h-full flex flex-col items-center justify-center gap-4"
            onClick={shareLocation}
            disabled={isSharing}
          >
            <Share2 className="h-8 w-8 text-pink-600" />
            <div className="text-center">
              <h3 className="font-semibold mb-1">Share Location</h3>
              <p className="text-sm text-muted-foreground">{isSharing ? 'Getting location…' : 'Send a map link to someone you trust'}</p>
            </div>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default SupportBoxes
