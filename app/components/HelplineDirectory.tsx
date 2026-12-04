import { Phone } from 'lucide-react'

const helplines = [
  { name: 'Emergency (Police / Fire / Ambulance)', number: '112', primary: true },
  { name: 'Police', number: '100' },
  { name: "Women Helpline / Domestic Abuse", number: '181' },
  { name: "Women Helpline (Police)", number: '1091' },
  { name: 'Ambulance', number: '102' },
  { name: 'Fire', number: '101' },
  { name: 'Cyber Crime', number: '1930' },
  { name: 'Child Helpline', number: '1098' },
]

const HelplineDirectory = () => (
  <div>
    <h2 className="text-2xl font-bold mb-1 text-pink-600">Helplines (India)</h2>
    <p className="text-sm text-gray-600 mb-4">Tap a number to call. Some states run additional or different local numbers.</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {helplines.map((h) => (
        <div
          key={h.number}
          className={`rounded-lg shadow-md p-6 flex flex-col items-center justify-center text-center transition-transform duration-300 hover:scale-105 ${
            h.primary ? 'bg-red-600 text-white sm:col-span-2 lg:col-span-4' : 'bg-white'
          }`}
        >
          <h3 className={`text-lg font-semibold mb-2 ${h.primary ? 'text-white' : 'text-gray-800'}`}>{h.name}</h3>
          <a href={`tel:${h.number}`} className={`flex items-center ${h.primary ? 'text-white' : 'text-pink-600 hover:text-pink-700'}`}>
            <Phone className="mr-2" size={18} />
            <span className="text-xl font-bold">{h.number}</span>
          </a>
        </div>
      ))}
    </div>
  </div>
)

export default HelplineDirectory
