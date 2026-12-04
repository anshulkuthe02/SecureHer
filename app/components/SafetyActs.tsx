import { Book } from 'lucide-react'

const acts = [
  {
    title: "The Sexual Harassment of Women at Workplace Act, 2013",
    description: "This Act provides protection against sexual harassment of women at workplace and for the prevention and redressal of complaints of sexual harassment."
  },
  {
    title: "The Protection of Women from Domestic Violence Act, 2005",
    description: "This Act provides for more effective protection of the rights of women guaranteed under the Constitution who are victims of violence of any kind occurring within the family."
  },
  {
    title: "The Dowry Prohibition Act, 1961",
    description: "This Act prohibits giving or taking dowry in connection with a marriage."
  },
  {
    title: "The Indecent Representation of Women (Prohibition) Act, 1986",
    description: "This Act prohibits indecent representation of women through advertisements or in publications, writings, paintings, figures or in any other manner."
  },
  {
    title: "The Bharatiya Nyaya Sanhita, 2023",
    description: "India's criminal code, in force since 1 July 2024 (replacing the IPC). It covers offences against women such as sexual offences, stalking, voyeurism, acid attacks and cruelty by a husband or his relatives."
  },
  {
    title: "The Immoral Traffic (Prevention) Act, 1956",
    description: "This Act provides for the prevention of immoral traffic in women and girls and for matters connected therewith or incidental thereto."
  }
]

const SafetyActs = () => {
  return (
    <div>
    <h2 className="text-2xl font-bold mb-1 text-pink-600">Safety Acts</h2>
    <p className="text-sm text-gray-600 mb-4">General information only, not legal advice. For help with your case call 181 or contact a lawyer / legal services authority.</p>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {acts.map((act, index) => (
        <div key={index} className="bg-white rounded-lg shadow-md p-6 transition-transform duration-300 ease-in-out transform hover:scale-105">
          <div className="flex items-center mb-4">
            <Book className="text-pink-500 mr-2" size={24} />
            <h3 className="text-lg font-semibold text-gray-800">{act.title}</h3>
          </div>
          <p className="text-gray-600">{act.description}</p>
        </div>
      ))}
    </div>
    </div>
  )
}

export default SafetyActs

