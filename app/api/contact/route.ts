import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Receives the "Contact Us" form. Messages are written to the server log
// (Vercel: Project -> Logs). Wire an email service here (e.g. Resend) to get them in your inbox.
export async function POST(req: Request) {
  try {
    const { name, email, message } = await req.json()
    if (
      typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string' ||
      !name.trim() || !/^\S+@\S+\.\S+$/.test(email) || !message.trim() ||
      name.length > 100 || email.length > 200 || message.length > 2000
    ) {
      return NextResponse.json({ ok: false, error: 'Invalid input' }, { status: 400 })
    }
    console.log('[contact-form]', JSON.stringify({ name, email, message, at: new Date().toISOString() }))
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false, error: 'Bad request' }, { status: 400 })
  }
}
