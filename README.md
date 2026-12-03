# SecureHer – Women's Safety & Emergency Assistance Platform

**SecureHer** is a women's safety web application designed to provide accessible emergency assistance, safety resources, and personal security tools through a single platform.

The application brings together emergency SOS assistance, emergency contact management, location-based services, audio/video recording, and safety awareness resources to help users respond to potentially unsafe situations.

---

## Key Features

### 1. Emergency SOS

- Dedicated SOS button for triggering an emergency alert.
- Device shake detection to initiate an SOS action.
- Emergency alert notifications within the application.

### 2. Emergency Services Locator

- Displays the user's current location using browser geolocation.
- Google Maps integration for displaying location.
- Emergency services section for discovering nearby assistance.

### 3. Emergency Contact Management

- Add and manage personal emergency contacts.
- Store contact names and phone numbers.
- Delete saved contacts whenever required.
- Persistent local storage using IndexedDB.

### 4. Audio & Video Recording

- Record audio and video through the device camera and microphone.
- Save recordings locally in the browser.
- View and delete previously saved recordings.

### 5. Fake Caller

- Activate a simulated incoming call experience.
- Customize caller name and phone number.
- Set a preferred date and time for a simulated call.

### 6. Emergency Helpline Directory

- Access a directory of emergency helpline information.

### 7. AI Assistant

- Integrated floating chat interface.
- Provides basic safety-related responses and guidance.

### 8. Safety Awareness Resources

- Safety acts and awareness information.
- Self-defense resources.
- Support and counseling interface.

### 9. User Profile

- Registration and login interfaces.
- User profile information.
- Dashboard for accessing different safety features.

---

## Tech Stack

| Technology              | Purpose                       |
| ----------------------- | ----------------------------- |
| Next.js 14              | React framework               |
| React 18                | User interface                |
| TypeScript              | Type-safe development         |
| Tailwind CSS            | Styling and responsive design |
| Shadcn/UI               | UI components                 |
| Lucide React            | Icons                         |
| IndexedDB (idb)         | Local data storage            |
| Google Maps API         | Maps and location display     |
| Browser Geolocation API | Current location access       |
| MediaRecorder API       | Audio/video recording         |

---

## Project Structure

```text
SecureHer/
│
├── app/
│   ├── components/
│   │   ├── AudioVideoRecording.tsx
│   │   ├── EmergencyContacts.tsx
│   │   ├── EmergencyServices.tsx
│   │   ├── FakeCaller.tsx
│   │   ├── FloatingChatbot.tsx
│   │   ├── HelplineDirectory.tsx
│   │   ├── Profile.tsx
│   │   ├── SafetyActs.tsx
│   │   ├── SelfDefense.tsx
│   │   ├── Sidebar.tsx
│   │   ├── SOSAlert.tsx
│   │   ├── SupportBoxes.tsx
│   │   ├── Header.tsx
│   │   └── Footer.tsx
│   │
│   ├── dashboard/
│   │   └── page.tsx
│   │
│   ├── login/
│   │   └── page.tsx
│   │
│   ├── register/
│   │   └── page.tsx
│   │
│   ├── lib/
│   │   └── db.ts
│   │
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   └── ui/
│
├── hooks/
├── lib/
├── public/
│
├── package.json
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

---

## Installation & Setup

Follow these steps to run SecureHer locally.

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/SecureHer.git
```

### 2. Navigate to the project directory

```bash
cd SecureHer
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the root directory.

Add your Google Maps API key:

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

Enable the required Google Maps APIs in your Google Cloud project.

### 5. Start the development server

```bash
npm run dev
```

### 6. Open the application

Visit:

```text
http://localhost:3000
```

---

## Data Storage

SecureHer currently uses browser-based storage for selected application data.

- **IndexedDB:** Stores emergency contacts and audio/video recordings.
- **LocalStorage:** Stores basic user registration information.
- **Browser APIs:** Access device location, camera, and microphone with user permission.

Data stored through these browser mechanisms is local to the user's browser and is not automatically synchronized with a remote server.

---

## Future Enhancements

The following improvements can help evolve SecureHer into a more comprehensive and production-ready safety platform.

- Real-time SOS notifications through SMS, email, and push notifications.
- Live location sharing with trusted emergency contacts.
- GPS-based route monitoring and safer route recommendations.
- Integration with verified police stations, hospitals, and emergency services.
- Automated emergency audio/video evidence capture and secure cloud storage.
- AI-powered emergency assistance and intelligent threat detection.
- Secure authentication and encrypted user data management.
- Multilingual support and accessibility improvements.
- Integration with official emergency response systems.

---

## Important Note

SecureHer is currently a prototype. Some features, including actual emergency notifications, automatic emergency response, live location sharing, and real-time emergency service discovery, require additional backend services and integrations.

The application should not be relied upon as a replacement for official emergency services.

---

## Contributing

Contributions, suggestions, and improvements are welcome!

1. Fork the repository.
2. Create a new feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a Pull Request.

```bash
git checkout -b feature/your-feature-name
git add .
git commit -m "Add: your feature description"
git push origin feature/your-feature-name
```

---

## Our Mission

We believe that safety, accessibility, and timely assistance should be available to everyone.

**SecureHer aims to leverage technology to create a safer environment by bringing essential safety tools and emergency resources together in one platform.**

_Building technology for a safer tomorrow._
