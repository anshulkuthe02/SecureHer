import { ExternalLink, PlayCircle } from 'lucide-react'

const topics = [
  { title: 'Basic self-defense moves', query: 'basic self defense techniques for women' },
  { title: 'Escaping wrist grabs', query: 'how to escape wrist grab self defense women' },
  { title: 'Situational awareness', query: 'situational awareness tips for women safety' },
  { title: 'Using a personal alarm / pepper spray', query: 'how to use pepper spray safely' },
  { title: 'Krav Maga for beginners', query: 'krav maga for women beginners' },
  { title: 'Staying safe in cabs & public transport', query: 'women safety tips cab public transport' },
]

const SelfDefense = () => (
  <div>
    <h2 className="text-2xl font-bold mb-1 text-pink-600">Self Defense</h2>
    <p className="text-sm text-gray-600 mb-4">Opens a YouTube search so you always see current, popular tutorials.</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {topics.map((t) => (
        <a
          key={t.title}
          href={`https://www.youtube.com/results?search_query=${encodeURIComponent(t.query)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group bg-white rounded-lg shadow-md p-6 flex flex-col gap-3 transition-transform duration-300 hover:scale-105"
        >
          <PlayCircle className="h-10 w-10 text-pink-500" aria-hidden />
          <h3 className="text-lg font-semibold text-gray-800 group-hover:text-pink-600">{t.title}</h3>
          <span className="text-sm text-gray-500 flex items-center gap-1">
            Watch on YouTube <ExternalLink className="h-4 w-4" />
          </span>
        </a>
      ))}
    </div>
  </div>
)

export default SelfDefense
