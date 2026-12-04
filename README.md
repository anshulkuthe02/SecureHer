# SecureHer 🛡️

A mobile-first women's-safety web app that puts **SOS, live-location sharing, emergency contacts, evidence recording, a fake incoming call, helplines and safety resources** in one place.

> **Read this first:** SecureHer is a front-end only app. It has **no backend, no SMS gateway and no police integration**. When you trigger SOS, the app prepares the message and location link and hands it to *your phone* (call 112, send SMS, WhatsApp/share). It never claims to have notified anyone by itself. In a real emergency always call **112**.

---

## 1. The problem

Many women feel unsafe while commuting, walking at night, using cabs, or even at home. In a crisis there is no time to unlock a phone, find a number, type a location and ask for help. Information (helplines, laws, what to do) is scattered, and tools that need accounts, servers or installs are slow to reach.

## 2. What SecureHer solves

| Problem | How SecureHer helps |
|---|---|
| Reaching help fast | One big SOS button (or shake the phone) → 5 s cancel window → **Call 112**, **text contacts with live location**, share, record |
| Telling people where you are | A Google Maps link with your coordinates is built into every SOS / "Share Location" message |
| Uncomfortable or unsafe situation | **Fake Call**: realistic incoming-call screen with ringtone, vibration and a spoken line |
| Evidence | **Audio / video recording** saved privately on the device, downloadable |
| Not knowing who to call | **Helpline directory** with tap-to-call (112, 100, 181, 1091, 102, 101, 1930, 1098) |
| Not knowing your rights | **Safety Acts** summary of key Indian laws |
| Finding help nearby / safer routes | **Emergency Services** page: map of your position, nearby police / hospitals / pharmacies, directions with safety tips |
| Privacy fears | Everything is stored **only on your device** (localStorage + IndexedDB) |

## 3. Features

- **SOS** – big button, 5-second cancel countdown, then: call 112, SMS all contacts (prefilled with location), share via any app, copy message, jump to recording
- **Shake-to-SOS** – on phones with motion sensors (iPhone asks permission once)
- **Emergency contacts** – add / delete, tap to call or text, phone validation
- **Share location** – native share sheet → SMS to contacts → copy link (fallback order)
- **Fake caller** – schedule (5 s / 30 s / 1 min / 5 min / custom time), ringtone generated in the browser, accept/decline, call timer
- **Recording** – video or audio-only, timer, playback, download, delete
- **Emergency services locator** – OpenStreetMap view (no API key), address lookup, Google Maps links for nearby help and directions
- **Safety tips assistant** – built-in rule-based helper (followed, cabs, walking alone, harassment, domestic violence, cyber-crime) with Call 112 / Open SOS buttons. *Not an AI model and not a live person.*
- **Helplines, Safety Acts, Self-defense** resources
- **Local accounts** – register / login / logout, password stored as a salted PBKDF2 hash, "delete my data" button

## 4. How it works (one workflow)

```
Open app ──► Register (once) ──► Dashboard
                                   │
        Add emergency contacts ◄───┤
                                   │
   Danger! ──► press SOS (or shake phone)
                │
                ├─► 5-second countdown ──► "Cancel – I'm safe"  (stops here)
                ▼
        App reads contacts (IndexedDB) + GPS location
                ▼
   Builds message: "EMERGENCY! I need help – <name>. Location: <maps link>"
                │
                ├─► [Call 112]          opens the phone dialer
                ├─► [Text my contacts]  opens SMS app, prefilled – you press send
                ├─► [Share…]            WhatsApp / any app
                └─► [Record evidence]   camera / mic → saved on device
```

## 5. Tech stack

- **Next.js 14** (App Router), **React 18**, **TypeScript**
- **Tailwind CSS**, **shadcn/ui** (Radix), **lucide-react** icons
- **IndexedDB** via `idb` (contacts, recordings) and **localStorage** (profile, session)
- Browser APIs: Geolocation, DeviceMotion, MediaRecorder, Web Audio, Web Share, Vibration, SpeechSynthesis
- **OpenStreetMap** embed + Nominatim reverse geocoding (no API key)
- One server route: `app/api/contact` (contact form)

## 6. Project structure

```
app/
  layout.tsx            root layout + toast container
  page.tsx              redirects to /dashboard or /register
  register/  login/     auth pages (shared form: components/AuthForm.tsx)
  dashboard/page.tsx    main screen, auth guard, global shake + SOS overlay
  components/           feature components (SOSAlert, SOSOverlay, FakeCaller, ...)
  api/contact/route.ts  contact-form endpoint
  lib/db.ts             IndexedDB setup
components/ui/          shadcn/ui primitives
hooks/                  use-toast, use-shake-detection
lib/                    auth.ts (local accounts), sos.ts (SOS helpers), utils.ts
public/                 logo and placeholder images
```

## 7. Run it locally

Requirements: **Node.js 18.18+** and npm.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build: `npm run build` then `npm start`. No environment variables are needed.

**Testing on a phone:** geolocation, camera/mic and password hashing need a *secure context*. Use `http://localhost` on the same computer, or deploy to Vercel (https). A plain `http://192.168.x.x` address will not work for these features.

## 8. Using the app

1. **Register** with name, email, mobile and a password (6+ characters). Data stays on this device.
2. Open **Contacts** and add at least one trusted person.
3. On a phone allow **location** (and motion access on iPhone for shake-to-SOS).
4. Press **SOS** (or shake) → wait 5 s or tap *Continue now* → Call 112 / Text contacts / Share / Record.
5. Set up **Fake Call** *before* you need it: caller name + time; keep the tab open with sound on.
6. **Recording**: choose Video or Audio only; stop to save; download from the list.
7. **Logout / Delete my data** are in the Profile tab.

## 9. Disclaimer

SecureHer supports, but does not replace, emergency services. The Safety Acts text is general information, not legal advice.
